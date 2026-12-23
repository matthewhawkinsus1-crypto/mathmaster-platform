# Bringing main into pull request 926

Rehearsed on 23 December 2026: main `870b3d781`, with one other pull request merged into it, then merged into `f22aa60c6`. Nothing was pushed to any pull request. **When one of these really lands, make the merge again for that exact main; do not reuse a tree or a file from here.**

| After | Head rehearsed | Git stops at | Resulting tree | Ledger |
|---|---|---|---|---|
| #901 | `b73bf72a2` | the ledger records of `TeacherHome.jsx`, `TeacherWorkspace.jsx`, `assignmentsTabView.jsx` and `LessonPreflightModal.jsx`; `tests/browser/teacherWorkflow/fixture.js` (one place) | `39d956acc366` | exit 0 |
| #918 | `ca3c72083` | the ledger record of `LessonPreflightModal.jsx` | `36d6349736ac` | exit 0 |
| #923 | `bac61c04a` | the ledger records of `TeacherWorkspace.jsx` and `LessonPreflightModal.jsx` | `c6169f06f7a1` | exit 0 |
| #925 | `8ad9b21e8` | the ledger records of `SignInAccess.jsx`, `TeacherWorkspace.jsx` and `assignmentsTabView.jsx`; `.github/workflows/student-teacher-journeys.yml` (one place) | `ef8b1e8f8986` | exit 0 |

No product file under `src` or `functions` stops git in any of the four.

## What each file must read

Each `after-NNN` folder has two diffs of the files git stopped at: `against-main.diff` (what #926 adds to that main) and `against-926.diff` (what main adds to #926).

- **Ledger records:** every record of both sides, in key order. No key had two different texts. A `-` line in these diffs is a last record that gained a comma.
- **`fixture.js` (#901):** #926's block (`parity`, `newcomer`) and then #901's block (`colleague === 'all'`), both whole. The three `gradeExport` lines that differ from main are #926's own edits.
- **`student-teacher-journeys.yml` (#925): the order matters.** #925's calculator step comes first, because it belongs to the job above, `pass3-student-journeys`. Then a blank line and #926's job `teacher-new-view`. The other way round is still valid YAML but moves the calculator step into the wrong job; `ciAreas` tests catch it.

## How

Inside the stopped merge, `python3 resolve.py` does the above. It then checks that every line either side added is still there, and exits 1 if one is lost. It keeps both sides wherever git stops, so read any stop that is not listed here by hand.

## Checked, and not checked

- The platform tests that any side changes: 108 (#901), 112 (#918), 205 (#923) and 274 (#925) pass, 0 fail.
- #901 in the new teacher view, in a browser: a teacher sees their own classes and not a colleague's, and one with no class is told to ask the administrator.
- Not run on these rehearsals: lint, build, first-load sizes, the whole platform suite and the browser journeys. They are for the real merge.
- With both #901 and #923 on main, those two stop on each other in `src/components/teacher/LessonPreflightModal.jsx`, without #926. That is for whichever of them lands second.
