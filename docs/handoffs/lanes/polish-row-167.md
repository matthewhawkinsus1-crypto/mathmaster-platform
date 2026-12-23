# Polish row 167: the Action Center on a phone, and the bell schedule

**HELD: each patch changes what a teacher sees on a phone, so each needs the owner's yes, by number.** The full platform suite on both together is running; its result will be written below.

**Cause:** `src/App.css:389` gives every teacher table 640px at any width. **These patches do not touch that rule.** Each overrides it for its own table only, below 768 only. The other tables it reaches are rows in the Polish notes.

## Ready

| Patch file in `slice-patches/` | Goes on | sha256 | Tree after |
| --- | --- | --- | --- |
| `ACTION-CENTER-PHONE-ROWS` | main `2e9ff54b9`, then the teacher data lane's `ACTION-CENTER-TABLE` (`5cc2b7d3`), `ACTION-CENTER-EMPTY-WORDS` (`2e02a295`), `ACTION-CENTER-STILL-CHECKING` (`4a9b612b`), in that order. All three are needed | `a801cfef4a80caf78fd956c73e7131e3ba500334fd18a5e2a044cb57ad64c027` | `232b03644dd6175d55829b3d960f971058ebba28` |
| `ACTION-CENTER-PHONE-ROWS-ON-MAIN` | plain main `2e9ff54b9`. Only instead of the one above, never both: none of the teacher data lane's Action Center patches applies after it | `153c59792a9b918a1714bda3fb07c926ccdb5e3824b6bfbbc31c8670027d4e2f` | `2a05094fbc3ac4830b7de0c215d33820ce3d933b` |
| `BELL-SCHEDULE-PHONE` | plain main `2e9ff54b9`, or after the first patch (tree `b66b2f2665e7c55969b76f08d8bd09caffcdf0aa`) | `bb0093323fd4505b6a7e720243d1c81ea1ba4aba32a5769b1f7facf77a209231` | `02f0a6cb96e71c7033f50d83c4cccf460d457b2c` |

All were applied with `git am` to a fresh checkout and gave these trees. Withdrawn: `a65e7964` and `ab7a3fc6`. Server functions: none. No rules, nothing under `.github/`.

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
| Its new platform test, and planted faults | Passes. Of 16 faults the browser check catches 14; the other 2 left the date whole, so there was nothing to catch | Passes. All 6 faults caught |
| Switch ledger against its parent | Exit 0 | Exit 0 |
| Build, first-load check | Exit 0 | Exit 0 |
| First load by content, names held still | 0 bytes on sign-in, Student home and Teacher home; no file changed | The same |
| Lint | Exit 0, whole repository, on the first cut; the changed files again after | The changed files: no error |
| Full platform suite | Running, on both patches together (tree `b66b2f26`) | The same run |

The layout, build and first-load checks ran on main `e9327740c`; since then main changed no file these patches touch, and the Action Center re-cut changed only browser tests.

- **The rows** are every kind the page can show: 12 titles over the 8 action types, open, and 3 completed. All invented.
- **CI** runs the reopen journey already, so R4 is covered there. The two new drivers, `actionCenterPhoneRows.mjs` and `bellSchedulePhone.mjs`, are in no workflow.
- **Ledger against main, the four Action Center patches together:** exit 1, because patches on the same lines join into new hunks. The three without this one also exit 1. Whoever joins them boxes those once.
- **`ACTION-CENTER-NAMES-THE-LESSON` and `ACTION-CENTER-WORDS`** go after this one; their lane re-cuts them. The lesson line, added by hand on top, passed the browser check.
- **`BELL-SCHEDULE-PHONE`** changes `ClassScheduleSettings.jsx`. No open pull request and no lane's patch file I could find changes it.

**Limits:** Chromium only; no real iPhone and no Safari, whose time boxes are drawn differently. The three lists above the Action Center's rows are still under 44px high.

## Verdicts received

| Patch | Verdict | What was done |
| --- | --- | --- |
| Action Center, first cuts `a65e7964` and `ab7a3fc6` | Take with changes, tests only (`claude/lane-ll-audit-row-167` at `98e37026`): two browser checks did not wait for the discipline rows | They now wait for a row of each source. With that answer 2.5 seconds late, the old cut is red and the new one passes. 480, 600 and 700 added. The driver's "passed" list was also wrong when settings ran side by side; its exit code was right |
| Action Center, the re-cuts | Waiting | |
| `BELL-SCHEDULE-PHONE` | Waiting | |

## Polish notes

Walked on main `e9327740c`, today's teacher view, at 390 by 844 and 360 by 740: the first screen of each of the 22 pages in the side menu and of the four classes. No page scrolls sideways itself.

![Students, Weekly Path, TEKS & Mastery, Analytics, Secure Exams, Class & Bell Schedule at 360](polish-row-167/other-pages-360.jpg)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Class & Bell Schedule, on a phone: the bell times | Start and end times are off the right edge. **Cured by `BELL-SCHEDULE-PHONE`, held** | yes | teacher | `ClassScheduleSettings.jsx:32` | the plain test school |
| Class & Bell Schedule, on a phone: Course & rigor by class | Each class's course level is off the right edge | yes | teacher | `ClassCourseSettings.jsx:16` (held by the polish top twenty lane) | the plain test school |
| Students, on a phone | Mastery is cut, and Supports, Math Path and Open are off the edge. The student's name opens the same page and is in reach | yes | teacher | `StudentsRoster.jsx` (held by pull request #925 and the teacher data lane) | the plain test school |
| Weekly Path, on a phone | The weekly goals table is cut after "Complete" | yes | teacher | `src/App.css:389` | the plain test school |
| TEKS & Mastery, on a phone | The matrix shows only the students' names; every figure is off the edge | yes | teacher | `TexasStandardsDashboard.jsx` (held by the teacher data lane) | the plain test school |
| Analytics, on a phone | The strand table's figures are off the edge | yes | teacher | `TeacherAnalyticsDashboard.jsx` (held by the teacher data lane) | the plain test school |
| Secure Exams, on a phone | The Test progress and proctor tables are cut. With no rows, even "No students are assigned this Test Cycle yet" is cut | yes | teacher | `TeacherSecureExamDashboard.jsx` (held by the teacher data lane) | the test school with `innerScreens=1` |
| Action Center, Status "Completed" | A finished retest is never listed, though finished follow-ups and check-ins are | no | teacher | `src/platform/teacher/teacherActionCenter.js`, the retest rows' `actionRequired` filter | a made-up finished retest |
