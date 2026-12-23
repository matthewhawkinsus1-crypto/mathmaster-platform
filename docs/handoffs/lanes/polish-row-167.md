# Polish row 167: the Action Center on a phone, and the bell schedule

**HELD: each patch changes what a teacher sees on a phone, so each needs the owner's yes, by number.** Both are audited (take) and the full platform suite is clean on the landing set with both on top.

**Cause:** `src/App.css:389` gives every teacher table 640px at any width. **These patches do not touch that rule.** Each overrides it for its own table only, below 768 only. The other tables it reaches are rows in the Polish notes.

## Ready

**The polish groups the owner said yes to on 23 December hold three of the Action Center patches in one landing file, `04-GROUP-4` (`c5adfb2f`). When that lands, use the first patch here.** The next two do not apply after it.

| Patch file in `slice-patches/` | Goes on | sha256 | Tree after |
| --- | --- | --- | --- |
| `ACTION-CENTER-PHONE-ROWS-AFTER-GROUP-4` | main `2e9ff54b9`, then landing file 04, alone or in the whole set of eight | `c74ca7383ddcd43d37ab9d11e847c8fc428d9c46b27b2caabcfdf65dcb124227` | after 04 alone `65a3839197fbdca3545f4f67cd709eac5445e073` |
| `ACTION-CENTER-PHONE-ROWS` | main `2e9ff54b9`, then the teacher data lane's `ACTION-CENTER-TABLE` (`5cc2b7d3`), `ACTION-CENTER-EMPTY-WORDS` (`2e02a295`), `ACTION-CENTER-STILL-CHECKING` (`4a9b612b`), in that order. All three are needed | `4c3b6ddddfaf397659fcd8e56015b8d80955c2181cac083dc918eb1ae740e6c4` | `a51fbc94efe06869740b38c3d126c2e1b2b3bd41` |
| `ACTION-CENTER-PHONE-ROWS-ON-MAIN` | plain main `2e9ff54b9`. Only instead of the two above, never with them: none of the teacher data lane's Action Center patches applies after it | `44feab18ece9d1941fe0d582b787184700b24ac6677c31c0e57d467ecbca03ae` | `e6a72a716d6a5f3d31bacfa71590f550f5cb89a4` |
| `BELL-SCHEDULE-PHONE` | plain main `2e9ff54b9`, or after the whole landing set and the first patch (tree `9408bf36a180da8c499287578e6a94f617a6b245`) | `8c5e8caaaa5390538910671ebb2ccacfa72db2f32e25299af6be14bec1ca2b47` | `3c0e75ac2f2bd3052a75be05a3209c94294250ab` |

All were applied with `git am` to a fresh checkout and gave these trees. Withdrawn: `a65e7964`, `ab7a3fc6`, `a801cfef`, `153c5979`, `dd0e1cd4` and, for the bell schedule, `bb009332`. Server functions: none. No rules, nothing under `.github/`.

## What a teacher sees change, on a screen narrower than 768 only

- **Action Center:** each row is a card. Its words wrap, and its buttons are as wide as the card and at least 44px high.
- **Class & Bell Schedule, both bell-time tables:** each period is a card, with its box and its start and end times on the screen, at least 44px to touch.
- **Words:** no new ones. Today's headings stand on each card.
- **For the owner to know:** a card is taller than a row. The audit measured 34 rows at 390 as about four more screens to scroll.

![Action Center at 390](polish-row-167/action-center-390.jpg)

![Action Center at 360](polish-row-167/action-center-360.jpg)

![Bell schedule: main at 360, then with the patch at 360, 390 and 390 dark](polish-row-167/bell-schedule.jpg)

## What ran

| Check | Action Center, both cuts | Bell schedule |
| --- | --- | --- |
| Browser check without the patch | Red at every phone size | Red at every phone size |
| Browser check with it: 390 and 360, light, 390 dark, both with text at 200%, then 768 and 1366 | Passes | Passes |
| The same at 480, 600 and 700 | Passes | Not run |
| `actionCenterReopenJourneys.mjs` with its new part R4, at 390 and 1440 | Passes; R4 is red without the patch | Not touched |
| Layout boxes and colours at 768, 1024 and 1366, text at 100% and 200% | The same: 382 boxes, light and dark (plain main: light) | The same: 138 boxes, light and dark; the time boxes were left out |
| Its new platform test, and planted faults | Passes. Of 16 faults the browser check catches 14; the other 2 left the date whole, so there was nothing to catch | Passes. All 7 faults caught, the cut-off keyboard ring among them |
| Switch ledger against its parent | Exit 0 | Exit 0 |
| Build, first-load check | Exit 0 | Exit 0 |
| First load by content, names held still | 0 bytes on sign-in, Student home and Teacher home; no file changed | The same |
| Lint | Exit 0, whole repository, on the first cut; the changed files again after | The changed files: no error |
| Full platform suite, on all eight landing files with both on top (main `2e9ff54b9`, tree `9408bf36a180da8c499287578e6a94f617a6b245`), finished 07:24 UTC, 23 December | **22,263 run, 22,261 pass, 0 fail, 2 skipped**, in 24 parts, each exit 0, counts added up. The two skipped are the Teams grade tests the teacher data lane also reports | The same run |

The layout, build and first-load checks ran on main `e9327740c`; since then main changed no file these patches touch, and the Action Center re-cut changed only browser tests.

**On the whole landing set with both patches on top** (tree `8e6c7277`): all three browser checks pass, and the Action Center check is red on the set without them. 402 boxes at 768 and 1366 are the same, light and dark. 0 bytes on the first load, by content. Ledger, build, first-load check and lint exit 0. The lesson's name is in that set and is whole on a phone.

**The last re-cut changed one line of one browser check,** `actionCenterPhoneRows.mjs`: it finds the button named "Open Grade Transfer" or "Open Grade Export". The demo evidence lane's `ACTION-CENTER-GRADE-EXPORT-NAME` (`a90a614c`) renames it. The check passes at all ten sizes with either name; the older line is red with the rename. That patch's ledger record needs a re-cut to go on after these. The Action Center checks above ran on trees that differ from the delivered ones by that line only.

- **The rows** are every kind the page can show: 12 titles over the 8 action types, open, and 3 completed. All invented.
- **CI** runs the reopen journey already, so R4 is covered there. The two new drivers, `actionCenterPhoneRows.mjs` and `bellSchedulePhone.mjs`, are in no workflow.
- **Ledger against main, the four Action Center patches together:** exit 1, because patches on the same lines join into new hunks. The three without this one also exit 1. Whoever joins them boxes those once.
- **`ACTION-CENTER-STILL-CHECKING` after the first patch:** its product change applies; its ledger record does not, and needs a re-cut by its lane. `ACTION-CENTER-WORDS` also needs one.
- **`BELL-SCHEDULE-PHONE`** changes `ClassScheduleSettings.jsx`. No open pull request and no lane's patch file I could find changes it.

**Limits:** Chromium only; no real iPhone and no Safari, whose time boxes are drawn differently: **the bell schedule is to be seen on a real iPhone.** The three lists above the Action Center's rows are still under 44px high.

## Verdicts received

| Patch | Verdict | What was done |
| --- | --- | --- |
| Action Center, first cuts `a65e7964` and `ab7a3fc6` | Take with changes, tests only (`claude/lane-ll-audit-row-167` at `98e37026`): two browser checks did not wait for the discipline rows | They now wait for a row of each source. With that answer 2.5 seconds late, the old cut is red and the new one passes. 480, 600 and 700 added. The driver's "passed" list was also wrong when settings ran side by side; its exit code was right |
| Action Center, second cuts `a801cfef` and `153c5979` | Take (`f4db12bd4`) | One test line changed since, on the lead's ruling |
| `ACTION-CENTER-PHONE-ROWS-AFTER-GROUP-4` `c74ca738`, and the alternatives `4c3b6ddd` and `44feab18` | **Take** (`d1f61e389`) | The first is the one to land. The same phone rules, on landing file 04's lines |
| `BELL-SCHEDULE-PHONE`, first cut `bb009332` | Take with changes (`f4db12bd4`): the keyboard ring round the time boxes was cut off, and no test saw it | The audit's cure is in, for the time boxes on a phone only; the shared rule at `src/index.css:298` is not touched. The browser check now Tabs through all 48 boxes and asks for a whole ring; with the cure out it is red, and so is the platform test |
| `BELL-SCHEDULE-PHONE`, the re-cut `8c5e8caa` | **Take** (`d1f61e389`), nothing left to change | |

## The same fault on other screens: who holds the file

Looked up on 23 December in every lane's patch files and status pages and in the open pull requests. **None is free, so none is cut here.** The same method would cure each.

| Screen and table | File that draws it | Held by |
| --- | --- | --- |
| Secure Exams, Test progress by student | `src/components/teacher/TestCycleControls.jsx:849` | teacher data (`TEST-CHECKS-FOLD`, in landing file 04; `TEST-CHECKS-WORDS`); classroom faults (`ITA-secure-test-item-analysis`); student Chromebook day (`LATE-TEST-ANSWERS-2-TEACHER-ROW`) |
| Secure Exams, live proctor monitor | `src/components/assessment/ProctorLiveMonitor.jsx:48` | teacher data (`SECURE-EXAMS-BUTTONS`, in landing file 04; `PROCTOR-MONITOR-WORDS`); grades 6 to 8 tools (`proctor-submit-asks`) |
| Class & Bell Schedule, Course & rigor by class | `src/components/teacher/ClassCourseSettings.jsx:15` | polish top twenty (`course-table-says-what-it-does`); demo evidence screens (`HONORS-MIX-READS-SECTIONS`) |
| Analytics, strand table | `src/components/analytics/DistrictAnalyticsView.jsx:8` | teacher data (`ANALYTICS-FITS-THE-CLASS`, in landing file 01; `ANALYTICS-WORDS`); coordinator reports (`EV-1`) |
| Students | `src/components/teacher/StudentsRoster.jsx:352` | pull request #925; teacher data (in landing file 01; `STUDENTS-INTRO-WORDS`); polish fixes; coordinator reports (`EV-1`); teacher first hour (form F) |
| TEKS & Mastery, matrix | `src/TexasStandardsDashboard.jsx:394` | teacher data (in landing file 01; `TEKS-WORDS`) |
| Weekly Path, goals by student | `src/components/teacher/WeeklyPathControls.jsx:260` | goal setting (`WEEKLY-PATH-PRACTICE-EXISTS`); polish fixes (`WEEKLY-PATH-WEEK`); teacher first hour (`weekly-path-no-class-words`) |

## Polish notes

Walked on main `e9327740c`, today's teacher view, at 390 by 844 and 360 by 740: the first screen of each of the 22 pages in the side menu and of the four classes. No page scrolls sideways itself.

![Students, Weekly Path, TEKS & Mastery, Analytics, Secure Exams, Class & Bell Schedule at 360](polish-row-167/other-pages-360.jpg)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Class & Bell Schedule, on a phone: the bell times | Start and end times are off the right edge. **Cured by `BELL-SCHEDULE-PHONE`, held** | yes | teacher | `ClassScheduleSettings.jsx:32` | the plain test school |
| Class & Bell Schedule, on a phone: Course & rigor by class | Each class's course level is off the right edge | yes | teacher | `ClassCourseSettings.jsx:16` (held by the polish top twenty lane) | the plain test school |
| Students, on a phone | Mastery is cut, and Supports, Math Path and Open are off the edge. The student's name opens the same page and is in reach | yes | teacher | `StudentsRoster.jsx` (held by pull request #925 and the teacher data lane) | the plain test school |
| Weekly Path, on a phone | The weekly goals table is cut after "Complete" | yes | teacher | `WeeklyPathControls.jsx:260` (held, see above) | the plain test school |
| TEKS & Mastery, on a phone | The matrix shows only the students' names; every figure is off the edge | yes | teacher | `TexasStandardsDashboard.jsx` (held by the teacher data lane) | the plain test school |
| Analytics, on a phone | The strand table's figures are off the edge | yes | teacher | `src/components/analytics/DistrictAnalyticsView.jsx:8` (held, see above) | the plain test school |
| Secure Exams, on a phone | The Test progress and proctor tables are cut. With no rows, even "No students are assigned this Test Cycle yet" is cut | yes | teacher | `TestCycleControls.jsx:849`, `ProctorLiveMonitor.jsx:48` (held, see above) | the test school with `innerScreens=1` |
| Action Center, Status "Completed" | A finished retest is never listed, though finished follow-ups and check-ins are | no | teacher | `src/platform/teacher/teacherActionCenter.js`, the retest rows' `actionRequired` filter | a made-up finished retest |

### Screens without a table of their own

Walked on main `2e9ff54b9`, today's teacher view, at 360, 390 and 768: Home, its live room (Room, Walkthrough, Attention), a class page and its lesson drawer, Assignments with its action menu and Create and Assign, the four steps of the review before assigning, and Parent Contacts. **No button, box or link is off the screen, covered or out of reach at any of the three.** The first screen of each only, with nothing pressed further. These are cut or crowded:

![The live room, the review's Delivery step and Parent Contacts at 360](polish-row-167/no-table-screens-360.jpg)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Review before assigning, Delivery, on a phone | The "Adaptive preview by question" table is cut at "Developing": 294 of 620 pixels show, and nothing says it scrolls. The same fault as row 167 | yes | teacher | `src/components/teacher/AdaptivePreview.jsx:66` (held by pull requests #925 and #928) | a lesson file from the repository |
| Home, the live room, a student's tile, at 360, 390 and 768 | The lesson's name is cut to "Systems of Equations…", so Lesson 2 and Lesson 3 read the same | yes | teacher | `src/components/teacher/LiveClassMonitor.jsx:263` (held by pull request #926) | the test school with a full class |
| Review before assigning, every step, on a phone | The assignment's name is cut in the blue bar, and the file's name after it does not show | no | teacher | `src/components/teacher/LessonPreflightModal.jsx:2680` (held by pull requests #901, #923, #926 and #928) | a lesson file from the repository |
| Review before assigning, every step, on a phone | The bar at the foot, with two sentences and two buttons, takes about a quarter of a 740 pixel screen, so little of the review shows at once | no | teacher | the same file | the same |
| Parent Contacts, Record contact, at 360 | The two date boxes stick out of their card's right edge by 3 pixels | yes | teacher | `src/components/teacher/ParentContactCenter.jsx:161` (`PARENT-CONTACTS-FORM`, in landing file 04, changes this form; not checked whether it cures this) | the plain test school |
