# My Math Path in a teacher's words: built (Q459)

The four parts of [the proposal](PROPOSAL.md), in both views. The merge is its own question.

| File | For | Tree after it | sha256 (first 16) |
|---|---|---|---|
| `my-path-teacher-words.patch` | main `df50a21a8` (tree `1219022437d2`) | `4aa0521d5f799d484974f2f078bac4866fc7061f` | `11ef951d5f5ec78e` |
| `my-path-teacher-words-after-928-and-home-5.patch` | main with #928 and Home patches 1 to 5 (tree `2c278f91975a`) | `b9aefd2d3303b698e6aed26016797da77198a982` | `d4c843074249c519` |

The two differ in one line of code and its test: after #928 the link opens the screen with that pull request's own `openTeacherTab`. On any other base only ledger records clash; ask and I cut it.

## What a teacher sees

- No Start button anywhere in a student's path. One line on the Path tab: "Only the student can start practice. To try the questions yourself, open Path Simulator." Path Simulator is a link; pressed in the running app, it opens that screen in both views.
- The table's words.
- "What the student reads" above each card's reasons, and the reasons exactly as the student has them.

## Beyond the table, for the owner to see

The same fault in lines the table did not list. Each is about the student now:

- A skill's card: "The student's score on this skill", "The student has mastered this skill". Its checklist is labelled "What the student reads".
- All topics: "Back to the student's path", "The class covered this unit earlier".
- My Progress and Practice History: "Progress so far", "The student used:", "on their own", and the note on how many answers are shown.
- The Path tab when nothing is open or the course is not known.
- **"Level 1 · Foundation" is not shown to a teacher.** A teacher's view does not read the student's levels, so it said Level 1 for every student.

## Checked

- The student's own screens: the markup is byte for byte the same on the 13 screens compared, before and after.
- Tests written first and seen to fail: `tests/platform/teacherReadsTheStudentsPath.test.mjs` (6), one more in `teacherStudentPathInspectorWiring.test.mjs`. Undoing each of 12 parts of the change turns a test red.
- Both cuts: ledger 0, lint 0, build 0.
- First load (as written / as downloaded): sign-in 0 / 0, student 0 / 0; teacher -7 / -1 on main, -2 / -5 after #928. The room comes from a value the Students page was given and never used.
- **The full suite has not run on it yet.**

Pictures in `built/`. By script, for the pictures only: the week's sessions were readable, and practice counted as ready.
