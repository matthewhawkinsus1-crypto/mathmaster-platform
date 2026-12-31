# Track 6: closed days, bell times and the course list, per district and per school

**Base:** `ad2e1ba374aa7a25847181ff51889fd07c052b81`, the tip of `claude/lane-after-release-set` when this lane started (30 December 2026).
**This branch** stands on the lanes lead's tip `50263f6e0`, which does not hold that base, so work is cut on the base in a local checkout and delivered here as patch files under `slice-patches/t06-district-calendar/`. No merge, no force-push.

**State, 30 December 2026.** **The auditor says TAKE for A, B, the workflow file, D1, C1, C2 and D2-AFTER-C, nothing owed.** Ready to land: A, B with the workflow file, D1, C1. C2 waits for the owner's yes to its words, D2 for the integrator. The whole unit suite is green on A alone and on the end tree, on this lane's machine and, on the end tree, on the auditor's.
**C3**, each browser holding its own district's calendar from the sign-in, tree `243fb25519ca`: whole suites green, here and, on the line, the auditor's. **The auditor says TAKE on all three files, nothing owed;** it goes in after C2 and D2. **C4**, a lesson stays open to a student with extra days while the days are not known, tree `dc1d6f2517de`: **the auditor says TAKE on all three bases, nothing owed on this track.** On it: tests/platform 25,641 and tests/tools 2,165, none red, 2 skipped; the walk 88 of 88; every break red; lint 0; ledger 0 on all three bases; the built site with the switch off is the base's and the line's. On the line's end tree `23109ac8c4d3`, every piece in it: tests/platform 25,796 and tests/tools 2,165, none red, 2 skipped.
**On the launch line** the pieces are cut again too; the table is in the patch folder's README. Row 99's files do not apply there. A to D2 there, tree `12c8b464c7cc`: whole suites green, tests/platform 25,757 (2 skipped) and tests/tools 2,165; **the auditor says TAKE on all seven, nothing owed.**

- **A:** also mends the script that copies the weekly planner to the server at deploy, which missed A's new file. **C2:** a save that worked is never called "Not saved"; one with no answer says "This may not have been saved."; the kinds of closed day are no longer cut off; its tab leaves the reset tab's line as it was. The other files are the same bytes.
- **B and the workflow file land in one step.** A unit test is red with B alone.
- C2's words and page wait for the owner (CAL1, CAL6 to CAL8). D2 waits for the integrator.

| File | sha256 | Applies on | Tree before | Tree after |
| --- | --- | --- | --- | --- |
| `A-CLOSED-DAYS-BY-DISTRICT.patch` | `0951701423d204ea2b971ae1b37fa83a0a11bae318f58f4c03eb595aecb6b2f7` | the base | `e0e6a530627c` | `53fbe5db596a` |
| `B-THE-CALENDAR-STORE.patch` | `d18b4fbad0fa43db9010badd30b2b6ad6e41292c275f65d361b98279e681c230` | A | `53fbe5db596a` | `503ff3d99afc` |
| `WORKFLOW-B-RUNS-THE-SUITE.patch` | `6f1a8a1fdb0da5d73fe49b03a5fd0b9cf3d5d0e7d5ff15a6906a079098aebead` | B, **in the same step** | `503ff3d99afc` | `ac21c722e6c6` |
| `D1-COURSE-LIST.patch` | `5afcb30aa35cd0c2d329b1386ff48be9ec887cc2aeeb6e728002b66332848e0f` | B and the workflow | `ac21c722e6c6` | `c8bb7049c0c8` |
| `C1-CALENDAR-CALLABLE.patch` | `906de80a4bd1855a8f5e20e0e2004aebfa565c09d0dae19d8b2709dc7e296d54` | D1 | `c8bb7049c0c8` | `45e5906b0520` |
| `C2-CLOSED-DAYS-PAGE.patch` | `4223f4e86e1f49658740958a2a2498d4cab6c51680caa6b010842cfc8bcf104a` | C1 | `45e5906b0520` | `0f33d6431c4b` |
| `D2-AFTER-C.patch` | `e1e50f3d7fb9dd67fa3b025e9ed3cf84fc1ca2c3ed3cac856d379d57cf7d3380` | C2 | `0f33d6431c4b` | `0ab49328edc7` |
| `C3-EACH-BROWSER-FROM-THE-SIGN-IN.patch` | `e183a7866439cb0e5ebe3471d3833ecb883e63b52e229f55e5bfb7d6d7a86684` | D2-AFTER-C | `0ab49328edc7` | `243fb25519ca` |
| `C4-A-LESSON-STAYS-OPEN-UNTIL-THE-DAYS-ARE-KNOWN.patch` | `7b5ede69a3862a8352e8d15baca3c61490af26e43945217e013f906002c16eab` | C3 | `243fb25519ca` | `dc1d6f2517de` |
| `D2-SAVE-CLASS-ASKS-THE-LIST.patch` | `3920ba8cce0998bf36b57e874dafcd3c0ffd4101a5fd02dd0d280a2267a3ec80` | D1, if D2 lands before C1 | `c8bb7049c0c8` | `1755a38d1e4b` |
| `A-OVER-THE-TRIAL.patch` | `3fa0bd0ce105695d7c53e1f89f391e55c981b4a0b34f70440385db93934837a7` | the trial, 02 to 60 | `49ded93b210f` | `d0c7a6f2edf7` |
| `B-THE-CALENDAR-STORE.patch` | `d18b4fbad0fa43db9010badd30b2b6ad6e41292c275f65d361b98279e681c230` | A over the trial | `d0c7a6f2edf7` | `d72f227ef0fd` |
| `WORKFLOW-B-RUNS-THE-SUITE.patch` | `6f1a8a1fdb0da5d73fe49b03a5fd0b9cf3d5d0e7d5ff15a6906a079098aebead` | B over the trial, **in the same step** | `d72f227ef0fd` | `b9062f6ea9f2` |
| `D1-OVER-THE-TRIAL.patch` | `aad36acec0a49336e4b055a34153cd43f87c5e71be5a3c77e0cb636997f36812` | B and the workflow over the trial | `b9062f6ea9f2` | `74c3f9406d84` |
| `C1-OVER-THE-TRIAL.patch` | `417bef817624fa2db1d840cd0b1ef5b4437ddbd5c0be390223cc7b7a6f5c05f3` | D1 over the trial | `74c3f9406d84` | `6ddd95c94830` |
| `C2-OVER-THE-TRIAL.patch` | `c0246194ea7fd952b9ade10ee052e46b7c9bd2952bec9d855242392e7d12b2b6` | C1 over the trial | `6ddd95c94830` | `9fd742860c06` |
| `D2-AFTER-C.patch` | `e1e50f3d7fb9dd67fa3b025e9ed3cf84fc1ca2c3ed3cac856d379d57cf7d3380` | C2 over the trial | `9fd742860c06` | `a8bbb4160161` |
| `C3-OVER-THE-TRIAL.patch` | `efb81ed70371127e9b4e5e162d0c64bdb2f61ab8c00ab3fa12092046d1b6c793` | D2 over the trial | `a8bbb4160161` | `b0ca7cc93c6c` |
| `C4-A-LESSON-STAYS-OPEN-UNTIL-THE-DAYS-ARE-KNOWN.patch` | `7b5ede69a3862a8352e8d15baca3c61490af26e43945217e013f906002c16eab` | C3 over the trial | `b0ca7cc93c6c` | `0919a5c973ce` |

**Withdrawn, do not use:** A `3c295d7604f4`, over the trial `6a3a452ae957` (with the switch off, the weekly planner's copy lacked a file); C2 `dd4fd00bc17b`, over the trial `6541b2c10f61`; C3 `e0cf08e14cc2` and `b6fae62d3717`, over the trial `945887513a24` and `37156326faae`. The other files are the same bytes as before, on new trees.

**Run:**
- The whole unit suite: on A alone 25,582 tests, on the end tree 25,602. None red; 2 skipped in each, not by this track. The trees between, and the trial's, had their near tests and the ledger only.
- This track's emulator suite 20 of 20 on the end tree. The callable isolation suite 5 of 5 on the end tree before this cut (no server file has changed since).
- Breaks red: A 30 of 30, and the copy script 4 of 4; B 34 of 34; D1 and D2 28 of 28; C 22 of 25 in the first run, then 8 of 8 and the menu's width at all four sizes. Of the three, one is
  caught since by a sharper test, one was aimed at the wrong line and is red on the right one, and one is caught by the unit test that was not in that run.
- The page in Chromium on the shared sealed rig ("proved"), on the end tree, at 1366 x 768 and 390 x 844, light and dark: 60 of 60 checks, axe finds nothing.
- Lint 0. Switch ledger 0 at the end of both orders. The built site is the base's, and the trial's, file for file, so the first load is unchanged (138,273 / 663,035 / 789,202 bytes).

- The other 39 emulator suites the planner names, on the end tree: all green (callable isolation among them).

**C3, on `243fb25519ca`:**
- tests/platform 25,638, none red, 2 skipped; tests/tools 2,165, none red. This track's emulator suite 22, callable isolation 5, callable boundaries 168, first
  sign-in 39, two districts 28, all green. Lint 0. Switch ledger 0 on the first base, over the trial and on the line.
- Every break made on purpose is red. The walk in Chromium on the sealed rig ("proved"), on this tree, 86 of 86: a student's sign-in, a calendar that comes late on an
  open page, and a file that cannot come, among them.
- Off, the built site is the base's and the line's, file for file; first load change 0 / 0 / 0.
- **Not run:** its whole suites over the trial and on the line; the planner's other emulator suites; CI's browser jobs; Firefox and WebKit.

**Light check on main `39c9edb0c258` (tree `64c2a6711931`), 31 December. Nothing recut.**

- With the launch line at `745b83aa9f33`, the line these files were cut on: all nine pieces apply unchanged, to `47da64f51847`. The records-only files apply too: A to C1 `63e180cd49f8`, A to D2 `66611006898c`, A to C4 `c4dba452ca09`. The merge took the line's side of the three ledger records that clash.
- With the line's newer tip `7867fcc5ec`: A, B, WORKFLOW and D1 apply; **C1 does not**, so C2 to C4 were not tried. Five hunks in four files: one ledger record and three tests. No app code. It already fails on the earlier tip `4d25218b4813`: first at `e9b3ae308e` (one hunk), then at `ff6d38117e` (all five). The lanes lead: no recut until the base that will land is named, then one recut and one audit.
- Without the line, on bare main: A does not apply, as it needs files that only the line has.
- Switch ledger in one step from this main: one record gone, for the bare line as well. It is the record of the settings release (`functions/shared/districtTenancy.mjs.json`), which the line carries and main now has already; it is not these pieces'. With that record taken out, the bare line and all three records-only trees pass.
- Near tests on `47da64f51847`: 40 files, 443 pass, 0 fail. No whole suite, emulator suite, browser walk or build was run.
- First load: no browser file these pieces change was changed by main's move. Not measured again.

**The switch ledger in one step, every piece A to C4 on:** 0 from the first base, from the trial and from the line. From main `666581f983f9`, for the line and these pieces in one landing, it fails on joined records only; three records-only files put that right (the patch folder's README), the auditor says TAKE. Measured again on the newer main `06614a7ee2e2`: they serve there unchanged.

**New words a teacher would read, all with the switch on only** (CAL9 and CAL10 answered yes, by the lanes lead's word; 3, 4 and 6 wait: CAL11, CAL12, CAL14):
1. An absence is marked: "Attendance saved; extension update pending" (as today), then "Your district's closed days have not reached this device yet, so the new due date is not worked out. Check the connection, wait a minute, then try again."
2. "Keep" or "Shorten it" pressed then: "Not changed yet", and the same sentence.
3. The same buttons, when the calendar has moved the date since it was shown: "Not changed yet. Your district's closed days have changed this date since it was shown. Look at the date again, then choose."
4. Releasing feedback, for each class: "your district's closed days have not reached this device yet, so extra time could not be checked".
5. Grade Export: no new words; the student is among those "held for extensions".
6. The principal's report: "Your district's closed days have not reached this device yet, so this report may leave a student out. Check the connection and wait a minute: the buttons to send it come back then."

**Not run:** the rules suite on the end tree by this lane (no rules file changes in these pieces); CI's browser jobs; Firefox and WebKit; the whole unit suite over the trial; the district administrator's own tab over the trial, in a browser.

### The rules file, apart from the rest. NOT APPLIED

`RULES-ONLY-NOT-APPLIED-A-DISTRICT-READS-ITS-CALENDAR.patch`, sha256 `9ed8b7987d81311a83ccb4ef14ee1fd0cc48e9bb55af7ce890141acb9b3628ae`.
On the base: `e0e6a530627c` -> `df1660c8d761`. It applies unchanged over the trial's 02 to 60 and after A, B, D1 and D2.

- A district's own students, teachers and administrators may read `districts/{id}/settings/calendar`, one document at a time. Another
  district's people, a sign-in with no district and somebody signed out are refused. Nobody writes it from a browser. The document does
  not say who saved it: that is in the audit log alone. The rule has no switch.
- It is the integrator's file, and deploying rules needs the owner's yes for that one thing. **Nothing else here depends on it.**
- **Without it,** the calendar comes with the server's answer at sign-in. A teacher's page asks that question already, so it costs one more
  document read. A student's does not, so it costs one more call to the server each time a student's page opens, with two document reads,
  and a short wait. With the rule it is one document read for each person and no call.
- Held by `tests/rules/districtCalendarRules.test.mjs`: 12 tests; 9 of 9 breaks red. The whole rules suite passes on this cut, 628 of 628, and the 1,310 unit tests in files
  that read the rules.

## What is one district's today, and what reads it

### 1. Closed days: a constant in code. Nothing per district exists

Source: `functions/shared/schoolYearCalendar.mjs` (`SCHOOL_YEAR_2026_27`); the browser re-exports it from `src/curriculum/calendars/schoolYear2026-2027.js`.

| Reader | What it decides |
| --- | --- |
| `functions/shared/supportDeadline.mjs` (`addSchoolDays`, `extendDueInstant`, `withStudentSupportDates`) | A student's own later due date, on the server and on every screen: `sectionDeadline.mjs`, `classroomStudentDeadlines.mjs`, `latePassStore.mjs`, `studentAssignmentControls.js`, `studentDeadlineResolver.js`, `feedbackReleaseHold.js`, `unfinishedDueWork.js` |
| `functions/shared/latePoints.mjs` (`lateDaysBetween`) | How many days late an answer is, so the points taken off. Its switch is off |
| `functions/shared/disciplineTracker.mjs` (`schoolDaysEndingOn`) | The window for repeated violations, the weekly report day |
| `src/app/shell/schoolCalendarKeys.js` | Attendance and absence screens: `TeacherWorkspace.jsx`, `attendanceExtensionControls.js`, `useTeacherActionCenterData.js` |
| `LiveClassMonitor.jsx`, `askTeacher.js` | The same set, built again in each: missed meetings, next class |
| `classTimeFact.js` | Whether an answer was given in class; also the first and last day of school |
| `studentControlsMigration.js` | The first full school day after a migration |
| `scripts/lib/maintenanceMode.mjs`, `scripts/audits.mjs`, `tests/browser/teacherWorkflow/schoolClock.mjs` | Operator tools and tests |

### 2. Pacing calendars: a list by district, off

`functions/shared/pacingCalendars.mjs`: `PACING_BY_DISTRICT` is **off**. Read by `functions/lib/weeklyPathServerPlan.js`, `districtUnits.js`, `studentPathOptions.js`, `PacingControls.jsx`, and `AuthProvider.jsx` through `__PACING_CALENDARS__`. The calendars themselves (`src/curriculum/calendars/algebra1-*`, `algebra2Honors-*`) take their closed days from 1. That switch's own note says the closed days are not part of it.

### 3. Bell schedule: one record per district already, none per school

`districts/{id}/settings/classSchedule`, with the shared `settings/classSchedule` behind it (`OWN_SETTINGS` is `readOwn`; `readDistrictSettings` is on). Read by `src/App.jsx` and handed to the student and teacher screens; on the server by `functionsCommon.js`, `gradingFunctions.js`, `testCycleFunctions.js`, `disciplineFormBatch.js`. Edited in `ClassScheduleSettings.jsx`.

- **Who may save it:** the design will allow a district's administrator to set the times, and its teachers to choose A Day or B Day (question 2; detail with the owner).
- **Fixed in code:** eight periods, named "Period 1" to "Period 8" (`classSchedule.mjs`, and again in `classModel.mjs`); an A/B week.
- The bell-times check (`bellTimesToFix.js`) and "bell times follow the day" are screen checks on this one record. They are reused, not copied.

### 4. Course list: constants, in several places

| List | Read by |
| --- | --- |
| `functions/shared/classModel.mjs` `COURSES` (five) | `ClassesAdmin.jsx`, `PathSimulator.jsx`, `PathCoverageAudit.jsx`, `StudentFrameChrome.js`; the server's check when a class is saved |
| `src/platform/rigor/courseProfiles.js` `COURSE_OPTIONS` (two) | `ClassCourseSettings.jsx`, `courseRigor.js` |
| `src/AssignmentIntakeBase.jsx` (two, typed into the screen) | Making an assignment |
| `functions/shared/texasStandardFacts.mjs` `TEXAS_MATH_ACTIVE_COURSES` | `TexasStandardsDashboard.jsx`, `QuestionStandardsEditor.jsx`, `useTeacherLearningPaths.js`, `teksScreenCourse.js`, `authoringContract.js` |
| `functions/shared/aiLessonImportPolicy.mjs` `LESSON_IMPORT_COURSES` | Lesson import |
| Path lists in `mathPathFunctions.js`, `pathCoverageService.js`, `ccmrCoverageAudit.js` | The platform's own question banks. Not a district's choice: left alone |

### 5. Schools

`functions/lib/schoolStore.js` holds school records behind a switch that is off, and nothing loads it. No class, student or teacher carries a school yet. So "per school" needs a class to name its school first.

### Seen, not in this track's brief

The time zone is written into 43 files under `src` and `functions` as one zone. A district in another zone would have its closing times wrong.

## Overlap with the integrator's trial

- `11-New-district-set-up-screens-off` changes `AuthProvider.jsx`, `ClassesAdmin.jsx`, `App.jsx`, `administrationView.jsx`, `vite.config.js`, and adds `DistrictSetupSteps.jsx`. A closed-days screen belongs beside its steps. It has no calendar, bell or course step, so nothing is duplicated.
- `05` and `28` change `LiveClassMonitor.jsx`; `59` changes `vite.config.js`.
- Piece A shares `LiveClassMonitor.jsx`, `TeacherWorkspace.jsx` and `vite.config.js` with the trial. Tried over all of it: one line of `vite.config.js` and two ledger records are joined by hand, in the second cut.

## The plan: one switch, `OWN_CALENDAR`, off

| Piece | What | Waits for |
| --- | --- | --- |
| A | One pure module: a district's calendar, a school's over it, and every reader in 1 asking it by district and school. Off: the shipped constant, byte for byte. On: a district with no calendar has weekends only, never another district's days | nothing |
| B | The server's store and two callables (read, save) for a district's own administrator, with an audit line. Emulator tests: one district's administrator can never read or set another's | the yes to 1 decides who; built as recommended |
| D1, D2 | Cut. The course list, per district; then `saveClass` asks it | 7; D2 also the integrator's word on `accountsFunctions.js` |
| C | The browser is told its calendar with the sign-in's answer, and the administrator's screen | 1, 5, 6; trial 11 on the line |
| E | A class names its school; closed days, bell times and courses per school | 3, 4, and the integrator's word on who owns school records; held |

**Where it is kept:** `districts/{id}/settings/calendar`, a document the rules already refuse to every browser. So A, B and D need no change of `firestore.rules`. For C there are two ways, with the rules file above and without it.

## Questions for the owner (posted as CAL1 to CAL8)

1. May only a district's administrator (and you) change its closed days and course list, with teachers reading them? **Recommended: yes.**
2. Should a district's administrator set the bell times, while its teachers choose A Day or B Day? **Recommended: yes.**
3. Build it for a whole district first, and for each school second? **Recommended: yes.**
4. Should a school use its district's closed days, bell times and courses until it sets its own, and be able to add closed days but not open on a day the district is closed? **Recommended: yes.**
5. If a day is closed after work was assigned, should the class's due date stay as the teacher set it, with the new closed day never counted as a late day or as one of a student's extra days? **Recommended: yes (nobody gets less time).**
6. Should a closed day be removable only while it is at least 14 days away, so no student loses time already promised? **Recommended: yes.**
7. If a district leaves a course off its list, should it disappear from the menus for new classes and assignments, while classes and work that already use it stay as they are? **Recommended: yes.**
8. Should a new district with no calendar yet have only weekends closed, with a line telling its administrator to add its days? **Recommended: yes.**
