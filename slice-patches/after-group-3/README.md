# After group 3: patch W, and #926 with group 1

## W: "Assign to class" in the Library

`A11Y-W-ASSIGN-FROM-LIBRARY.patch`, sha256 `f35ad108cdfb80018a13b20e6f3afea2f467b8ad152bb7e199406ff5db4bbe8e`, 10,620 bytes. **It needs the owner's own yes.**

Commit message: "Library: Assign to class takes the keyboard to the lesson's dates and classes"

**What changes (WCAG 2.4.3), in both teacher views:** "Assign to class" goes to Assignments and opens the lesson's dates and classes. The keyboard was left on nothing. Now it is on that form, which is named by its lesson. When the form closes, the keyboard is on the lesson's own menu, or on the heading of the list the lesson folds into. The same is true of Cancel when the form was opened from a lesson's menu. With the keyboard, a ring is drawn round the form.

![Before and after](../../docs/handoffs/lanes/accessibility-fixes/pictures/w-assign-from-library.png)

| Gate | Result |
| --- | --- |
| Base | `f22aa60c6` (#926) with group 1 (#928, `14ba2d47c`), tree `e0815b3d8f705522858d17ecae5bbfb0dacb8d90`; with W, tree `a3f0ad2f3ec197d44cf62b6ae49cca4cd19556b6` |
| Cases G6 and G6-new | red on the base (after the press: nothing; after Cancel: nothing), green with W, in both views |
| Ledger, lint, `audit:theme-colors`, build and budget | exit 0 |
| First load | **no code added**: 0 bytes as written on all three screens. As downloaded: sign-in +11, a student's Home +33, a teacher's Home +41, though those files hold the same number of characters: only the names of changed files inside them differ, and names compress a little differently. The form and its focus code are in a chunk that was already lazy |
| Full `npm run -s test:platform` | to run after the one below |

## #926 first, then group 1 (#928) on top

Both change three lines of `src/app/teacher/TeacherWorkspace.jsx`, and two ledger files. **`928-on-926/` holds the three files as they must read after the merge.** Each line keeps both changes: #926's `nv.view`, and group 1's `openTeacherTab`, which opens a screen beside the navigation instead of blanking the page.

Rehearsed: main `870b3d781` with #926 (`f22aa60c6`) merged, then merged into #928's branch (`14ba2d47c`). Git stops at these three files and no other; with them in place the tree is `e0815b3d8f705522858d17ecae5bbfb0dacb8d90`. If a head or main moves, the tree changes.

**Do not put the three files in whole once main has moved.** They carry only #926 and group 1, so they would silently undo any other pull request that changed the same files: #901 (a teacher sees only their own classes) would lose 18 lines, and #925, #923 and #921 change `TeacherWorkspace.jsx` too. Instead, merging main into #928's branch:

1. `TeacherWorkspace.jsx`: take main's version, then `git apply` `TeacherWorkspace.jsx.over-926.diff`, which is exactly group 1's change to it. Tried with each of those four merged first, one at a time: it applies, and nothing of theirs is lost.
2. The two ledger files: these ones only if main's copies are still #926's (blobs `f2ee2abb9779` and `314c65f97fc4`); otherwise they are cut again.

Each file's `.over-926.diff` and `.over-928.diff` show it against both parents.

| File | sha256 |
| --- | --- |
| `src/app/teacher/TeacherWorkspace.jsx` | `b656dd9450afb90d34f02e8235d55d1d217787de3212076ce1434b956802b935` |
| `docs/plans/switch-ledger/src/app/teacher/TeacherWorkspace.jsx.json` | `981ab709f6435b299194490ed66dae434d2b5e69fcea0ef962089763ca9bd6c7` |
| `docs/plans/switch-ledger/src/components/teacher/LessonPreflightModal.jsx.json` | `defd7f38c56fea20bf391dcfc1407d1f57e74517353fc09246fa17d7d4d37b57` |

| Gate, on that tree | Result |
| --- | --- |
| Ledger, lint, build and first-load budget | exit 0 |
| Group 1's browser cases, in both teacher views | 18 of 18 pass |
| Teacher drivers and journeys | running |
| Full `npm run -s test:platform` | running |

`JOIN-GROUP-1-ON-926.patch` is the whole of group 1 on #926, the base for W.

**Groups 2 and 3** go onto the joined tree with W in code. Their ledger rows do not go on by themselves (main has gained rows in the same files), so they will need cutting again there.
