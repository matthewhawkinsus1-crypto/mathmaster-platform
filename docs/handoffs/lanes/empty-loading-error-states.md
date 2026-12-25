# Lane: empty-loading-error-states

Branch `claude/lane-empty-loading-error-states`. Audit: audit one. What every screen of the new teacher view and the new student view says when there is nothing, when a read is slow, refused, or has no connection, and when a save fails. Newest entry on top.

## 25 December 2026, 22:40 UTC: on `main` again. The guard and the weekly goal are done; patch 3 is cut again for a red browser check that was its own

**Audit one:** the guard: take, and first. Of the others it asked three things, all done here. The weekly goal is its own patch. A refused weekly goal, pacing or override goes back to the last value read or saved, also when two changes were on their way; a unit test and the journey hold it, and the unit test fails with the earlier code. Assignments that were not read (signed in with no connection, nothing kept) are said to be not read. The Edit Questions notice is `main`'s again (`repairCenterLegacyAssignment.test.mjs`). The guard's own bytes have not changed since the audit read them.

Base: `main` `e079f93ece87d2cdbc1a589ea57ae859905f142b`, tree `696029594ccb` (#1014, the second joined set, merged). They apply in this order; only patch 3's bytes changed.

| Patch | sha256 | Tree after |
| --- | --- | --- |
| `slice-patches/SETTINGS-NOT-SAVED-OVER.patch` (the settings guard: detail with the owner. **Alone, first**) | `0902610f4948959cc7b0aeb02318758f09792c2c9bc8d8d73a29264ea4058023` | `fc6a975578c8b21d1b41df926bcdb99d3dde3dd6` |
| `slice-patches/WEEKLY-GOAL-OF-ITS-CLASS.patch` (Weekly Path shows and saves the chosen class's own goal. **Alone, second**) | `3fc288f28262faddfaeae70c363a0bd5b11c8f9ce9188441f51352773b3650b9` | `93207a18f5497a4767051a0dbf8c89e60660bd4e` |
| `slice-patches/NOT-READ-IS-NOT-NONE.patch` (teacher's screens) | `f5aecc646806ea4a46c34e10fea135b02018264ee5bdeb2e89adcc8c18f0c724` | `daaac1f4714168fddb0ad9667bfdb0abba518187` |
| `slice-patches/STUDENT-NOT-READ-IS-NOT-NONE.patch` (student's screens, sign-in) | `66d75be4cb49e7d22e88f71228597aeecd7b10647ae3ff364cecb63eedb46243` | `0ca66708265677cd844457a693f07961c4b8b6ac` |
| `slice-patches/REFUSED-SAVES-SAID-PLAINLY.patch` (refused saves, no connection) | `ed1808b36700f49b6d8d9df6e89e24f8bffcea34306449881cda5b3bcc24fede` | `e287a7bd5a13da7612c6adf292dfc55197e95333` |
| `slice-patches/EMPTY-SCHOOL-SENTENCES.patch` (empty Library and Gradebook, assignments not read) | `d98a39534c58eae6edcc271b7c409b658b60a2ee6b19f5e653e5dddde8b73c96` | `7bdeb543d84f10b8fcbfc32315a7cdae04d490a9` |

**What ran:** the six applied in order on `main`'s tip give exactly those trees. Switch ledger over the whole set in one step: exit 0, 44 hunks in 9 files for the guard alone, 49 in 10 with the weekly goal, 329 in 75 for all six, none unexplained; `switchLedger.test.mjs` 14 of 14. Lint 0. Theme colours audit passed. The new browser journeys `savesRefused` and `presenceUnread` passed at 1366 and 390. The new unit tests of the first four patches, 16 of them, are all red on `main`.

**First load, `npm run budget:exact`, `main` then the end tree of the first four:** sign-in 134.0, 134.2 KB; student Home 649.8, 650.8 KB; teacher Home 763.6, 766.2 KB. Within the baseline.

**The guard:** audit one took the cut on `ec2d0ec57`, where near tests were 7,679 of 7,679 and `polish-screens` (54 commands) and `teacher-new-view` (3) all exit 0. This cut carries the same guard, shorter: #1013 already words the refused saves, so its words are kept ("Could not save the A/B schedule") and nothing of them is changed. **The guard's last cut (`1454c287…`) was called READY by this lane and was not.** `tests/platform/refusedInWords.test.mjs` is red with it (audit one found it). It was not among the five reds of the lane's near run: it had never been run, because the lane chose its near tests by the names of the changed files, and that test puts the names together from pieces. The near list now also takes every test that names a changed file's folder: 941 files for the guard in place of 674. **The cure:** the guard throws one error of its own and knows it by itself, not by its words; no test was changed, and what a teacher sees is the same. **On #1013's head `6a770f227` now:** `refusedInWords` and eight more files 64 of 64 on the end tree, the journey `settingsUnread` at 1366 and 390 on the guard's tree, ledger exit 0 on the guard's, the weekly goal's and the end tree, lint 0. **The guard, on `main` `c87620a65` (its cut `b80c7b13…`):** near tests 9,511 of 9,511 (941 files, none skipped); `polish-screens` 58 commands and `teacher-new-view` 3, all exit 0, no alarm. **On this base so far:** ledger exit 0 at each step, lint 0 and twelve near files 74 of 74 on the end tree. **The guard on this base:** `polish-screens` 59 commands and `teacher-new-view` 3, all exit 0, no alarm. Near tests 9,843 of 9,845 (963 files, none skipped); the two reds are `answerKeyAnswersEveryQuestion` and `choiceBoxKeysAreOptions`, red on `92c7fee40` with no patch at all, and green with the guard on that branch's next head `692792e8d` (tree with the guard `12d3f234b0b9`), where the integrator mended them. All six apply on `692792e8d` unchanged. **The weekly goal:** near tests 7,477 of 7,477 on `main` `c87620a65`; on `692792e8d` (tree `7538728ba8a6`) `polish-screens` 59 commands and `teacher-new-view` 3, all exit 0, no alarm. **All six together, on `692792e8d` (tree `0263cff3fd87`):** near tests 11,845 of 11,845 (1,232 files, none skipped). **The seven browser jobs there:** 84 of 85 commands at exit 0, no alarm. **The one red was patch 3's own:** `yourSchoolJourneys.mjs`, "Open Grades" on Your school left the keyboard on nothing (red in both runs with the patches, in neither without). When the grades arrived the gradebook's code was asked for only then, and the wait for it hid the whole page for a moment. The gate now holds that wait in its own place: 3 of 3 runs clean, and `gradesWaitStaysInItsPlace.test.mjs` holds it and fails without the fix. The guard and the weekly goal do not have that gate. **On `main` now:** ledger exit 0 at each step, lint 0, eleven near files 58 of 58 on the end tree. **Running on it:** `teacher-case-review`, the near tests, the other six browser jobs. **Cut again:** #1013 already says on Home and Classes that the computer is offline (`TeacherOfflineNotice`), so the top bar's line is on the other screens only; the journey counts one line on each. **Owed:** the audit's word on this cut; the owner's on E1 to E6.

**One check edited (named up front):** `tests/platform/teamsSyncPanel.test.mjs` line 121. Old: `ready={stateLoaded}`. New: `ready={stateLoaded && recordsRead}`. Stricter: nothing is sent to TEAMS before the students' grades are read, as well as the export history. `main`'s own copy of that check is red on the patched app at that one line.

**No server function, rule or index is touched.** Files other open work also changes: `TeacherWorkspace.jsx` (#1003, #1005), `App.jsx`, `StudentDashboardView.jsx`, `StudentIdentityBar.jsx` and `StudentRewardsCenter.jsx` (#1005). The lines are different ones, but a join is likely if they land first.

### Questions for the owner (all six patches are OWNER-GATED)

| # | Question | Recommendation |
| --- | --- | --- |
| E1 | When something could not be read, may the teacher's screens say so, with Try again, in place of "0", "none" or a wait with no end? | Yes |
| E2 | The same for the student's My Rewards and Tests & Exams, and may a student in no class be told that? | Yes |
| E3 | After a failed account load, may "Try again" stand before "Return to sign in", and may a sign-in that takes over 12 seconds say so? | Yes |
| E4 | May a school setting that could not be read be shown as not read, with Try again, and refused a save until it is read? | Yes, first of the six |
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
| A save refused | "Not saved. The saved settings could not be read, so nothing was changed. They are being read again: check them, then save.", "The folder was not added / renamed / removed" |
| A save refused, everywhere on the teacher's side | "Something went wrong on our side. Try again in a moment." (already on `main`), in place of the database's own words. "Pacing is / The weekly goal is what it was. Try again.", "The skill overrides are what they were. Try again." |
| Contact, Export all | "The contact history could not be read, so no file was made. Try again." |
| Conduct, a save | "The violation was not undone. It is still on the record; try again.", "The detail was not saved. Try again.", "Nothing was sent to the district form. Try again.", "No message was queued. Try again.", "That was not saved. Try again.", "The SchoolStatus switch was not saved. It is what it was.", "This was not logged in Parent Contacts. Try again.", "The principal report was not marked sent. Try again.", "The settings were not saved. Try again." |
| Files and TEAMS, a save | "The grade files could not be made. Try again.", "The upload was not marked. Try again.", "The district ID was not saved. Try again.", "The TEAMS link was not saved. Try again.", "The grades were not made ready for TEAMS. Try again.", "The choice of lessons was not saved. Try again." |
| The new view's top bar, on every screen but Home and Classes | "No internet connection. What you see may be out of date, and a change is not saved until the connection is back." |
| Home and Live room, statuses on their way | "Checking who is working…", after 12 seconds "Still loading who is working…" |
| Library and Gradebook, nothing in them | "No assignments yet. Create one under Assignments and it shows here.", "No assignments yet", "This class has no students yet." |
| Every teacher screen, the assignments not read | "Your assignments could not be read, so none are shown. Try again"; in the lists "Your assignments could not be read", "They show here once they are read.", "Assignments not read" |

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
| 15. Setup, Weekly Path, Pacing, Library, marking periods (`11`, `12`) | The settings guard: detail with the owner. The rule enforced: a setting that was not read is shown as not read and is never saved over. **Fixed**, the guard | yes | teacher | app/teacher/unreadSetting.js | the test school |
| 16. The bell schedule or a Library folder, a save that is refused | Nothing at all. **Fixed**, the guard | yes | teacher | classSettingsControls.js, assignmentLibraryControls.js | the same |
| 17. Student, Rewards, not read (`13`) | "0 available", "100 more to go", and "Temporarily unavailable" while it is only slow. **Fixed** in the second patch | yes | student | StudentRewardsCenter.jsx | Oakley Garza |
| 18. Student, Tests, not read (`14`) | "Nothing here yet." twice, under an error line that can be a programmer's. **Fixed**, second | yes | student | StudentSecureExamDashboard.jsx | the same |
| 19. Student in no class (`15`, `16`) | "No assignments have been given to your class yet", "Period Unassigned", Class Points "Temporarily unavailable… check back soon" for good. **Fixed**, second | yes | student | StudentDashboardView.jsx, StudentIdentityBar.jsx | the same |
| 20. Sign-in, the account slow or failed (`18`) | "Loading your MathMaster workspace…" for ever. Failed: only "Return to sign in", which signs out a student who then has no connection to sign in with. **Fixed**, second | yes | student, teacher | app/shell/SessionGate.jsx | the same |
| 21. Students, a teacher with classes and no student (`17`) | "No students match that search." Nobody searched. Not fixed: `StudentsRoster.jsx` is #1003's until it lands | yes | teacher | StudentsRoster.jsx | an emptied school |
| 22. Students, the grades refused or on their way | "Establishing Baseline" beside every student. Not fixed, for the same reason | yes | teacher | StudentsRoster.jsx | Algebra II, Period 3 |
| 23. Student, My Path, no connection | "0 of 48 skills mastered" under "Can't reach MathMaster right now". Not touched: #1003 and #1006 hold those files | yes | student | MyMathPathApp.jsx | Oakley Garza |
| 24. Plan, Weekly Path, choosing another class | After a class's weekly goal is changed, another class shows a goal that is not its own. The rule: a class's goal is only ever its own. **Fixed**, alone | yes | teacher | WeeklyPathControls.jsx | the test school |
| 25. Attendance, support notes, a save refused (`20`) | "Missing or insufficient permissions." The same could show on some 30 other teacher screens. **Fixed**, fourth, with a test that lists the files that still print an error's own text and why | yes | teacher | attendanceExtensionControls.js, ParentContactCenter.jsx and others | every write refused |
| 26. Weekly Path, Pacing, a save refused (`21`) | "The change is showing locally but did not reach the server", and the new value stays on screen as if saved. **Fixed**, fourth | yes | teacher | pathPacingControls.js | the same |
| 27. Contact, Save contact with no answer yet | Nothing says it is being saved, and nothing stops a second press. The top-twenty lane holds it (its contacts set); not in these patches | yes | teacher | ParentContactCenter.jsx | writes held |
| 28. Any teacher screen with no internet connection (`23`) | "Saving…" for as long as it lasts, or nothing; no word that the connection is gone. **Fixed**, fourth, new view only | yes | teacher | next/TeacherTopBar.jsx | the browser set offline |
| 29. Home in class, the statuses only slow (`24`; refused, `25`) | "0 working, 8 not started" of students at work. **Fixed**, fourth | yes | teacher | next/NewTeacherHome.jsx | the class in session, reads held |
| 30. Student, no connection, work not sent yet | "Offline, your work is saved on this device and will send when you reconnect" (as `main` says it). True; not changed | no | student | saveStatusModel.js | read in the code, not walked |
| 31. Plan, Library, a school with no assignments (`26`) | "No assignments match this filter." No filter is on. The Gradebook's chooser asks for an assignment when there is none. **Fixed**, fifth | yes | teacher | AssignmentLibraryBase.jsx 371, GradebookAssignmentBar.jsx 121, 152 | the test school with its assignments taken out |
| 33. Library, Assignments, Gradebook, signed in with no connection and nothing kept (`27`) | "No assignments yet" of assignments nobody read (audit one's finding, in this lane's own new words). **Fixed**, last | yes | teacher | AssignmentLibraryBase.jsx, assignmentsTabView.jsx, GradebookAssignmentBar.jsx | the assignments' read answered by an empty cache |
| 32. Home, the class list refused at sign-in | "No classes yet… Only an administrator can create one." of a teacher who has four. It does add "If you should have a class, reload this page." Not touched: that screen is the first-hour lane's | yes | teacher | next/NewTeacherHome.jsx | the classes read refused |
