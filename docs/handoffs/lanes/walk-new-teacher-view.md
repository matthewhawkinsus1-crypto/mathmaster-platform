# Lane: walk-new-teacher-view

Branch `claude/lane-walk-new-teacher-view`. A visitor walk of the NEW teacher view, made-up demo school only. Newest entry on top.

## 2026-12-25 16:12 UTC: set 1 in a second form, joined after the two sets that land before it

The lanes lead's order: the first-hour lane's `teacherNext.css` cure, then the assignments lane's `EDITOR-TWO-TOGETHER`, then this set.

| What | Value |
| --- | --- |
| Joined patch | `slice-patches/walk-new-teacher-view/set-1/WHOLE-SET-AFTER-FIRST-HOUR-AND-EDITOR-TWO.patch`, sha256 `3b0c37dca97e4a1870bda24aa4a46502fdc4e797e31839824e3ef92149fd1ddd` |
| Goes on | `main` `bbd2fce5a9fd` + `new-view-keeps-shared-button-look.patch` (sha256 begins `806312391fd9`) + `EDITOR-TWO-TOGETHER.patch` (sha256 begins `bd043224ca1d`): tree `8635445181a80593b6badc3ed6703e7cd0cfc7dc` |
| Tree after | `e0e67ae14f1e7d7a5a4513ce81fe2f25b3db2b68` |
| What differs from set 1 alone | one record file, `teacherNext.css.json`: both lanes' rows kept, in key order. No line of code or test. `EDITOR-TWO-TOGETHER` does not touch the Library's file, so nothing had to be joined there |

- **Ran on the joined tree:** switch ledger from `main` over all three sets, exit 0, 17 hunks, all boxed; `switchLedger.test.mjs`, 14 pass; the platform test files that name a changed file, all pass.
- **Not run on the joined tree:** any browser job, the build.
- **CI's `teacher-new-view` on set 1 alone:** passed (796 s, 3 commands). `polish-screens` is still running.
- **Other lanes' patches, code only, tried in both orders with set 1:** `TEACHER-RAIL-SCROLLS` (`af6c6926e4df`), `IPHONE-BOX-ZOOM` (`5929f7f9b6bf`) and `MASTERY-BAND-NEEDS-WORK` (`b73f583be1a5`) all join. A plain `git apply` fails on `teacherNext.css.json` for each: keep both rows. The keyboard lane has no branch pushed that I can find, so its patch was not tried.

## 2026-12-25 15:55 UTC: set 1 is cut and waits for audit one

| What | Value |
| --- | --- |
| Base | `main` `bbd2fce5a9fd5a16d15ecfcb3fb7b024e7cf42f9` |
| Whole set in one patch | `slice-patches/walk-new-teacher-view/set-1/WHOLE-SET.patch`, sha256 `d65481e6010a7ea7855373e3a57d5c5e128efb33688ecc091823e844da867010` |
| 1, tab in sight | `1-TAB-IN-SIGHT.patch`, sha256 `56b8fedfec9539d35db5639268260f99bd3d925bde1a8a3714af7dd9ca060c7a` |
| 2, reads from the left | `2-READS-FROM-THE-LEFT.patch`, sha256 `47afba735a8cc566697cdfea141e9463357b938f0f09687b020cb3a2ba966c83`. OWNER-GATED |
| 3, words that lead somewhere | `3-WORDS-THAT-LEAD-SOMEWHERE.patch`, sha256 `f2b1dd5f8ee75190ae32ee29c84bbe21fe1dcc41cba8e1e952953c40ad60d837`. OWNER-GATED |
| Order | 1, then 2, then 3: they share one browser test file |
| Tree after all three | `780fa6fb4a0bf4a51fa840516f6000074765c052` (the whole-set patch gives the same tree) |
| Server functions touched | none |
| Edited existing checks | none. Three journeys and one test file are added |

**Ran, on the end tree unless said:**

- New browser journeys `tabInSight`, `left`, `unlinked` in `newTeacherViewParityJourneys.mjs`, light, 1366 and 390, in CI's fonts: 6 of 6 pass, 0 findings. The same file against `main`'s own `src/`: 5 findings, 1 pass. The one pass is `tabInSight` at 1366, where all tabs fit.
- New `tests/platform/newTeacherViewPlainPlaces.test.mjs`: 2 pass; on `main`'s `src/` both fail.
- The 22 platform and tools test files that name a changed file: all pass (run before the ledger records were added; `src/` has not changed since).
- Switch ledger from `main` over the whole set: exit 0, 10 hunks, all box a. `switchLedger.test.mjs`: 14 pass.
- `npm run build`: exit 0. First-load check: within baseline. The bytes by content were not measured.

**Running now:** CI's jobs `polish-screens` and `teacher-new-view`, through the shared rig.

**Not run:** the other browser jobs the planner names for these files, `tests/tools` as a whole, CI's plain checks, the full platform suite. **Audit's word:** not yet.

## Questions for the owner

| No. | Question | My recommendation |
| --- | --- | --- |
| W1 | In the new teacher view, may every page start at the left edge? Today five pages centre their titles and paragraphs. | Yes |
| W2 | May these lines change? (a) On four TEAMS tabs, for a class with no TEAMS section: "This screen fills in once the class has its TEAMS section." with a button "Add it on the Sync tab". (b) On the Gradebook, before a class is chosen: "The class you pick stays chosen as you move to other pages." (c) In the Library: "active", "late window", "scheduled", "closed" or "not assigned yet" instead of "onTime". (b) and (c) also show in the classic view. | Yes to all three |

## How it was walked

- The shared rig at `308fa23a5`, proved sealed before the first page. CI's fonts.
- The demo school's files come from `claude/preview-new-student-view` at `728cd6e16`, joined by hand onto `main`'s tip. This is the rig's build, not the preview's own command. Where a server function has no stand-in here (creating a lobby, a practice test, a join code, messaging a family), the screen was not judged.
- Every tab, at 1366 x 768 and 390 x 844, with "All classes" and with one class: seen.
- Buttons: a script pressed the buttons of each tab once, at 1366 only, on one class. It was slow and I do not claim it reached every one: Math Tools was left out, at most 45 kinds of button a tab were tried, and what opens inside a panel or dialog was not pressed. Phone buttons: not yet pressed.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| 1. Any place with many tabs, on a phone, come back to it from Home (390) | The tab you are on is out of sight, so none looks chosen. [Picture](walk-new-teacher-view/01-tab-in-sight.jpg). Fixed in set 1 | yes | teacher, visitor | src/components/teacher/next/TeacherTopBar.jsx | none needed |
| 2. Live Challenge, Google Classroom, Math Tools, Schedule, Gradebook with no class (1366, 390) | Titles and paragraphs centred, on pages between others that start at the left. [Laptop](walk-new-teacher-view/02-google-classroom.jpg), [phone](walk-new-teacher-view/02-math-tools-phone.jpg). Fixed in set 1 | yes | teacher, visitor | src/components/teacher/next/teacherNext.css:427 | demo school |
| 3. TEAMS: Differences, Routes & make-ups, Outlook, TEAMS gradebook, classes not linked (1366, 390) | Each card says "Enter this class's TEAMS section to start" with no box, then sends you to another tab with nothing to press. [Picture](walk-new-teacher-view/03-teams-not-linked.jpg). Fixed in set 1 | yes | teacher, visitor | src/components/teacher/TeamsSyncClassCard.jsx:431 | all four classes |
| 4. Gradebook, All classes (1366, 390) | Names pages this view does not have: "Classes", "Grades", "Grade Export". [Picture](walk-new-teacher-view/04-gradebook-choice.jpg). Fixed in set 1 | yes | teacher, visitor | src/components/teacher/GradebookAssignmentBar.jsx:36 | demo school |
| 5. Plan, Library (1366, 390) | "onTime" under each lesson, even one given to no class. [Picture](walk-new-teacher-view/05-library.jpg). Fixed in set 1 | yes | teacher, visitor | src/AssignmentLibraryBase.jsx:434 | six lessons |
| 6. Plan, Assignments (1366, 390) | A green badge "ONTIME" on each lesson. [Picture](walk-new-teacher-view/06-assignments-ontime.jpg). Waits: the file is in #1005 | yes | teacher, visitor | src/app/teacher/assignmentsTabView.jsx:253 | four lessons |
| 7. Students, on a phone (390) | The Mastery column is cut: "Establishing Basel". The other columns and Open are out of sight, and nothing says the table slides. [Picture](walk-new-teacher-view/07-students-phone-cut.jpg) | yes | teacher, visitor | src/components/teacher/StudentsRoster.jsx | whole school |
| 8. Setup, Schedule, on a phone (390) | "Course leve" is cut at the edge. [Picture](walk-new-teacher-view/08-schedule-phone-cut.jpg) | yes | teacher, visitor | src/components/teacher/ClassScheduleSettings.jsx | none needed |
| 9. Any student's name, the side panel (1366) | The name is centred over a line that starts at the left. [Picture](walk-new-teacher-view/09-student-panel-centred.jpg) | no | teacher, visitor | src/components/teacher/StudentProfileDrawer.jsx | Kai Adler |
| 10. Setup, Schedule, Special bell schedule for today (1366) | "…for 2026-12-16 only": a computer's date. [Picture](walk-new-teacher-view/10-special-bells-date.jpg) | no | teacher, visitor | src/components/teacher/ClassScheduleSettings.jsx:244 | none needed |
| 11. Gradebook, a lesson, press "0 Complete" (1366) | Headings with no row and no word under them. Seen before, first-hour walk row 11. [Picture](walk-new-teacher-view/11-gradebook-empty-filter.jpg) | yes | teacher, visitor | src/app/teacher/gradebookTabView.jsx | Algebra II, Period 3 |
| 12. Plan, Weekly Path (1366) | Four boxes in one row at three heights; the round numbers are drawn as tall ovals. [Picture](walk-new-teacher-view/12-weekly-path-boxes.jpg) | no | teacher, visitor | src/components/teacher/WeeklyPathControls.jsx:138 | Algebra I, Period 1 |
| 13. Live Challenge, open Question Library (1366) | A programmer's text: "Give a question a pathToolId", seven code names, "Upload JSON". [Picture](walk-new-teacher-view/13-question-library-codes.jpg) | yes | teacher, visitor | src/components/liveChallenge/ | none needed |
| 14. Class page, All classes (1366, 390) | Period 3, Period 3, Period 1, Period 5. Home and the chooser go by period. The Sync tab has the same mixed order. [Picture](walk-new-teacher-view/14-class-order.jpg) | no | teacher, visitor | src/ClassesWorkspace.jsx | four classes |
| 15. Grading, Readiness (1366, 390) | "n=0 evidence-qualified", "2 unique students". [Picture](walk-new-teacher-view/15-readiness-n0.jpg) | yes | teacher, administrator, visitor | src/components/analytics/DistrictAnalyticsView.jsx:9 | Algebra II, Period 3 |
| 16. Assignments, on a phone (390) | Each lesson's tick box has a line to itself. Seen before, row 251. [Picture](walk-new-teacher-view/16-assignments-phone.jpg) | no | teacher, visitor | src/app/teacher/assignmentsTabView.jsx | four lessons |
| 17. Setup, Path Simulator, Rename (1366; read in the code) | The browser's own grey question box, not one of the app's | no | teacher, visitor | src/components/teacher/PathSimulator.jsx:656 | none needed |
| 18. Setup, Math Tools (1366, 390) | Two titles for one page, "Math Tools Lab" and "Math Tools Preview Bench". On a phone the second title's two lines touch. Picture: row 2, phone | no | teacher, visitor | src/dev/MathToolsLab.jsx:127 | none needed |

**Left to others:** page titles, picture characters, the repeated Failure notices button (teacher-view-standard lane, Q503); Mastery's six buttons (first-hour lane); the attendance messages (rows 469, 521); "Compact roster first" and "canonical student ID" (polish-fixes-teacher-data).
