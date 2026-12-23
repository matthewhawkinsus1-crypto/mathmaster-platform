# Polish row 167: the Action Center on a phone

**HELD: it changes what a teacher sees on a phone, so it needs the owner's yes, by number.** Not delivered until the full platform suite, still running, is written below.

**Cause:** `src/App.css:389` gives every teacher table 640px at any width. Row 167 is on main `e9327740c`, and still there with the teacher data lane's three Action Center patches.

**What a teacher sees change**, on a screen narrower than 768 only: each row is a card. Its words wrap, and its buttons are as wide as the card and at least 44px high. From 768 up, and in print, nothing changes.

**Words:** no new ones. "Class / period", "Date / due" and "Status" are today's headings; on a phone they stand on each card.

![At 390](polish-row-167/action-center-390.jpg)

![At 360](polish-row-167/action-center-360.jpg)

## The patch, in two cuts: take one

| Patch file in `slice-patches/` | Goes on | sha256 | Tree after |
| --- | --- | --- | --- |
| `ACTION-CENTER-PHONE-ROWS` | main `e9327740c`, then the teacher data lane's `ACTION-CENTER-TABLE`, `ACTION-CENTER-EMPTY-WORDS`, `ACTION-CENTER-STILL-CHECKING`, in that order. All three are needed | `a65e796487b147d933b2b9211835099ff9574de1912bcfc33fe9227453a90245` | `6edc8216e16ac4c7647047ffadf5cfe9df0ffd96` |
| `ACTION-CENTER-PHONE-ROWS-ON-MAIN` | plain main `e9327740c`, if this is taken before those | `ab7a3fc6349dae0739ba4aa92358fe293ce8afeda3ae286f15ab6b67acdf0819` | `463af3321d61c4416db98f3b09e4a547a938b1a7` |

Both were applied with `git am` to a fresh checkout and gave these trees. Server functions: none. No rules, nothing under `.github/`. No open pull request changes `TeacherActionCenter.jsx`.

`ACTION-CENTER-NAMES-THE-LESSON` and `ACTION-CENTER-WORDS` change the same lines and need a re-cut by their lane. The lesson line was added by hand on top of this patch, and the browser check passed with it.

## What ran

| Check | On the three patches | On plain main |
| --- | --- | --- |
| Browser check without the patch, at 390 and 360, light, dark and text at 200% | Red | Red |
| Browser check with it, plus 768 and 1366 | Passes, all 7 settings | Passes, all 7 settings |
| `actionCenterReopenJourneys.mjs`, 390 by 844, with its new part R4 | Passes; red without the patch | Passes |
| The same at 1440 by 900 | Passes | Not run |
| Every layout box and colour of the page (382 boxes) at 768, 1024 and 1366, text at 100% and 200% | The same, light and dark | The same, light |
| New platform test and the other Action Center tests | 42 pass | 45 pass (two more files) |
| Switch ledger against its parent | Exit 0 | Exit 0 |
| Build and first-load check | Exit 0 | Exit 0 |
| First load by content, names held still | 0 bytes on sign-in, Student home and Teacher home; no file changed | The same |
| Lint | Exit 0 | Not run |
| Full platform suite | Running | Not run |

- **The rows** are every kind the page can show: 12 titles over the 8 action types, open, and 3 completed. All invented.
- **Planted faults:** 16. The browser check is red on 14. One it passed was no fault: a 6px gap before the date still leaves it whole, and a 16px gap is red. One, the list reaching 768, is red at 768.
- **In the layout pictures,** the edge of the side menu's fold button differs by smoothing in a few. It is outside the Action Center, and its box is the same.
- **CI** runs the reopen journey already, so R4 is covered there. The new driver `actionCenterPhoneRows.mjs` is in no workflow.
- **Ledger against main, all four together:** exit 1, because patches on the same lines join into new hunks. The three without this one also exit 1. Whoever joins them boxes those once.

**Limits:** Chromium only; no real iPhone and no Safari. The three lists above the rows are still under 44px high.

## Verdicts received

None yet.

## Polish notes

Walked on main `e9327740c`, today's teacher view, at 390 by 844 and 360 by 740: the first screen of each of the 22 pages in the side menu and of the four classes. No page scrolls sideways itself.

![Students, Weekly Path, TEKS & Mastery, Analytics, Secure Exams, Class & Bell Schedule at 360](polish-row-167/other-pages-360.jpg)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Class & Bell Schedule, on a phone | Each class's course level and its start and end times are off the right edge. Nothing says the tables scroll | yes | teacher | `ClassCourseSettings.jsx`, `ClassScheduleSettings.jsx`; `src/App.css:389` | the plain test school |
| Students, on a phone | Mastery is cut, and Supports, Math Path and Open are off the edge. The student's name opens the same page and is in reach | yes | teacher | `StudentsRoster.jsx` (held by pull request #925 and the teacher data lane) | the plain test school |
| Weekly Path, on a phone | The weekly goals table is cut after "Complete" | yes | teacher | `src/App.css:389` | the plain test school |
| TEKS & Mastery, on a phone | The matrix shows only the students' names; every figure is off the edge | yes | teacher | `TexasStandardsDashboard.jsx` (held by the teacher data lane) | the plain test school |
| Analytics, on a phone | The strand table's figures are off the edge | yes | teacher | `TeacherAnalyticsDashboard.jsx` (held by the teacher data lane) | the plain test school |
| Secure Exams, on a phone | The Test progress and proctor tables are cut. With no rows, even "No students are assigned this Test Cycle yet" is cut | yes | teacher | `TeacherSecureExamDashboard.jsx` (held by the teacher data lane) | the test school with `innerScreens=1` |
| Action Center, Status "Completed" | A finished retest is never listed, though finished follow-ups and check-ins are | no | teacher | `src/platform/teacher/teacherActionCenter.js`, the retest rows' `actionRequired` filter | a made-up finished retest |
