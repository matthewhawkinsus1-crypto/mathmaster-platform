# Track 6: closed days, bell times and the course list, per district and per school

**Base:** `ad2e1ba374aa7a25847181ff51889fd07c052b81`, the tip of `claude/lane-after-release-set` when this lane started (30 December 2026).
**This branch** stands on the lanes lead's tip `50263f6e0`, which does not hold that base, so work is cut on the base in a local checkout and delivered here as patch files under `slice-patches/t06-district-calendar/`. No merge, no force-push.
**State, 30 December 2026:** piece A is cut and with its auditor; NOT READY (the whole unit suite is still running). Piece B (the server's store) is being built.

| Piece | Patch sha256 | Tree before | Tree after |
| --- | --- | --- | --- |
| A, on the base | `b829fc03aaad68398cfbe5e991382bf2cd151c9c2debc8ae200a4805df792ee3` | `e0e6a530627c` | `e5c9c63538e3` |
| A, over the trial's 02 to 60 | `a7a546e0505ec59881b25f3181b2a5c0e1b4b9f74b4c45354186724637052f53` | `49ded93b210f` | `15b43a4fb90b` |

**Run for A:** its own 13 tests, seen failing before the code; 26 of 26 breaks red; lint 0; switch ledger 0 in one step, on both cuts; the built site is the base's file for file on both cuts; first load 138,273 / 663,035 / 789,202 bytes, change 0 / 0 / 0. Of the tests near the change, 4,260 passed and none failed before a time limit stopped that run.
**Not run for A:** the whole unit suite to its end; any emulator suite; any browser job; the sealed rig.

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
| C | The browser is told its calendar with the sign-in's answer, and the administrator's screen | 1, 5, 6; trial 11 on the line |
| D | The course list, per district | 7 |
| E | A class names its school; closed days, bell times and courses per school | 3, 4, and the integrator's word on who owns school records; held |

**Where it is kept:** `districts/{id}/settings/calendar`, a document the rules already refuse to every browser. So `firestore.rules` needs no change for A to D.

## Questions for the owner (posted as CAL1 to CAL8)

1. May only a district's administrator (and you) change its closed days and course list, with teachers reading them? **Recommended: yes.**
2. Should a district's administrator set the bell times, while its teachers choose A Day or B Day? **Recommended: yes.**
3. Build it for a whole district first, and for each school second? **Recommended: yes.**
4. Should a school use its district's closed days, bell times and courses until it sets its own, and be able to add closed days but not open on a day the district is closed? **Recommended: yes.**
5. If a day is closed after work was assigned, should the class's due date stay as the teacher set it, with the new closed day never counted as a late day or as one of a student's extra days? **Recommended: yes (nobody gets less time).**
6. Should a closed day be removable only while it is at least 14 days away, so no student loses time already promised? **Recommended: yes.**
7. If a district leaves a course off its list, should it disappear from the menus for new classes and assignments, while classes and work that already use it stay as they are? **Recommended: yes.**
8. Should a new district with no calendar yet have only weekends closed, with a line telling its administrator to add its days? **Recommended: yes.**
