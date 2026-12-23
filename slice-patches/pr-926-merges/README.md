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

Inside the stopped merge, `python3 resolve.py` does the above. It then checks that every line either side added is still there, and exits 1 if one is lost. In a file under `src` or `functions` it keeps both sides only when each is nothing but import lines; at any other stop there it leaves git's markers, says so, and exits 1. (An earlier copy kept both sides everywhere and could exit 0 on broken code.) Tests, workflows and documents still get both sides, so read any stop that is not listed here by hand.

## Checked, and not checked

- The platform tests that any side changes: 108 (#901), 112 (#918), 205 (#923) and 274 (#925) pass, 0 fail.
- #901 in the new teacher view, in a browser: a teacher sees their own classes and not a colleague's, and one with no class is told to ask the administrator.
- Not run on these rehearsals: lint, build, first-load sizes, the whole platform suite and the browser journeys. They are for the real merge.
- #901 and #923 stop on each other without #926: see the next part.

## #901 with #923

Rehearsed both ways on main `870b3d781`: #901 (`b73bf72a2`) landed and then #923 (`bac61c04a`), and the other way round. **Both orders stop at the same four files and give the same tree, `29e077f0fd76`.** Ledger exit 0 in both.

- **`src/components/teacher/LessonPreflightModal.jsx`, one place, the imports.** All three lines stay, in this order: `lessonClassesAfterPick`, then `otherTeachersClasses, otherTeachersClassesSentence` (both #901), then `ClassworkNotesSetup` (#923). Order has no effect on behaviour; it is fixed so that both ways give one tree. Nothing else in the file overlaps.
- **Three ledger records:** `TeacherWorkspace.jsx` (1 and 13 give 14), `workspaceAssignmentActions.js` (3 and 5 give 8) and `LessonPreflightModal.jsx` (6 and 10 give 12; 4 are main's own). All kept.
- `src/app/teacher/workspaceAssignmentActions.js` merges by itself. Read by eye: #901 changes which classes are saved and what a refused save says; #923 adds one field behind its switch. They do not touch the same lines.

Diffs in [901-with-923](901-with-923): `against-main-with-901.diff` and `against-main-with-923.diff`.

Checked on that tree: the platform tests either side changes plus those that read these two files, 851 pass, 0 fail; lint and build exit 0; #901's browser journey (`colleagueClassJourneys`, C1 to C12) passes. Not run: the whole platform suite, first-load sizes, and #923's own browser checks.

`resolve.py` keeps both sides here but leaves the three import lines in the order git gives them; put them in the order above by hand.

## Again on main `5f52032a5c5c`

Main moved on 23 December at 00:43 UTC (#906, #912, #915, #920). All six rehearsals were made again. Git stops at the same files and those files read exactly the same, so the diffs here still hold. Ledger exit 0 for each, and the platform tests either side changes pass. The trees are new because main is:

| After | Tree on `5f52032a5c5c` |
|---|---|
| #901 | `30df46165577` |
| #918 | `a10d3dc73db5` |
| #923 | `8a4ce08cdaa6` |
| #925 | `dbd64944eeba` |
| #901 with #923, either order | `a2bb28ff85d4` |

#925 then moved one commit, to `9daec8848` (three lines of one browser check). Audit nine rebuilt that merge: same stops, same files, tree `53b87f8ed84b`.

## #901 needs one more change in the same merge

Found by audit seven. After #901 the screens get only the teacher's own classes, so the new view's Home no longer named a student with no class whose period this teacher shares with a colleague. The usual view still says it. It cannot be fixed before that merge, because `allClasses` comes with #901.

**[new-home-roster-fix.diff](after-901/new-home-roster-fix.diff)** goes on top of the #901 merge, in the same merge commit. Made on tree `30df46165577` (main `5f52032a5` with #901, into `f22aa60c6`); it gives `1f359cc5e13c`.

- The new Home is handed every class, and uses them for that one row only. Family follow-ups and every other row still read the teacher's own classes.
- Tests: a colleague's class in the same period, in `newTeacherViewGrading.test.mjs`, and check C11 of `colleagueClassJourneys.mjs` now looks at the new view too. Each fails when its half of the change is taken out; the unit test also fails if follow-ups are given every class.
- Ledger, lint and build exit 0. First load against main with #901: sign-in 0 bytes, student 0 as written and 2 fewer as downloaded, teacher Home 173 and 115 fewer.
- Full platform suite on `1f359cc5e13c`: 22,175 tests, 22,173 pass, 0 fail, 2 skipped.
- #901's journey (C1 to C12) and the new view's parity journeys (96, 0 findings) pass.
