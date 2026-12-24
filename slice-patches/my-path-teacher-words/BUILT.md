# My Math Path in a teacher's words: built (Q459)

The four parts of [the proposal](PROPOSAL.md), in both views. The merge is its own question.

| File | For | Tree after it | sha256 (first 16) |
|---|---|---|---|
| `my-path-teacher-words.patch` | main `df50a21a8` (tree `1219022437d2`) | `1e9b9ba8ed444e988d6ca334fd9147afb8dd691e` | `552e5a8cbea84c52` |
| `my-path-teacher-words-after-928-and-home-5.patch` | main with #928 and Home patches 1 to 5 (tree `2c278f91975a`) | `04e26cbe067a1bb9ac5e99ae2d65e634cca5259a` | `e397e37edc44e545` |

The two differ in one line of code and its test: after #928 the link opens the screen with that pull request's own `openTeacherTab`. The second file also applies after #954, once Home patches 1 to 4 are on main: tree `9c35b680a30c` after four, `6812f413c83a` after five, `1cd68614432b` after eight; after five with #988 too, `457164f08b15`. On any other base only ledger records clash; ask and I cut it.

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

- The student's own screens: the markup is byte for byte the same on the 20 screens and states compared, before and after.
- Tests written first and seen to fail: `tests/platform/teacherReadsTheStudentsPath.test.mjs` (6), one more in `teacherStudentPathInspectorWiring.test.mjs`. Undoing any of the parts tried, one at a time, turns a test red.
- Both cuts: ledger 0, lint 0, build 0.
- First load (as written / as downloaded): sign-in 0 / 0, student 0 / 0; teacher -7 / -1 on main, -2 / -5 after #928. The room comes from a value the Students page was given and never used.
- The first cut (commit f92d38ece) failed four older tests that hold how the student's code is written. The tests stand unchanged; the code was reshaped so the student's lines are as they were. What a teacher sees did not change.
- Its 566 related test files, on the main cut: 5,703 passed, 0 failed. At 390 wide, in both views, nothing is cut or runs past the edge.
- **Full suite on main after #954 with Home patches 1 to 4 (tree `9c35b680a30c`): 25,077 passed, 0 failed, 2 skipped; lint and five browser journeys exit 0.** That was audit eleven's condition: take.
- On main after #988 (`e27e20318380`) with Home 1 to 4 (`36797d3c2ce8`) it applies unchanged and gives `cb209f66fd18`. Not run there.

Pictures in `built/`. By script, for the pictures only: the week's sessions were readable, and practice counted as ready.

## On the main it lands on: after polish set A

**Use `my-path-teacher-words-after-set-a.patch`**, sha256 `d7fc7f7e65fc0c48`. On the landing base `62ee00308b54`: after Home 1 to 4 (`7fc5a81cecd5`) it gives `2228b52f81e3`; after all eight (`821f6d83c9d9`), `b2beb8cb22ea`. On the base it was read on, `c8c7f3daa0b0`: `98887c113a00` and `4870a51ffca3`.

Two source files met set A, and both sides are kept:

- `WeeklyPathGoalPanel.jsx`: set A tells the student "Practice for this skill is being prepared. Your teacher can see when it is ready." and draws no Start. That line speaks to the student, so on a teacher's screen it now stands under "What the student reads", as every other reason does. This is new since the approved table.
- `StudentsRoster.jsx`: set A's way of writing the name, and this patch's link to the Path Simulator.

The tests that go through every screen now also have a week, a Path tab and a topic list with practice being prepared. **Audit eleven: the join is right; take, with one change:** nothing held the new lines. A test now does, and each of their three faults turns it red. No screen changed with it. Ledger 0, lint 0, 344 related tests passed. **The full suite of everything of this lane together (`ddd3909d7de5`, on the base before #992) is clean: 25,399 passed, 0 failed, 2 skipped; lint 0; its 7 browser journeys passed.**
