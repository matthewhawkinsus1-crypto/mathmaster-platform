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
| Full `npm run -s test:platform` | running |

## #926 and group 1 collide

Both change three lines of `src/app/teacher/TeacherWorkspace.jsx`, and two ledger files. Whichever merges second needs this; both files give the same tree, `e0815b3d8f705522858d17ecae5bbfb0dacb8d90`. Each line keeps both changes: #926's `nv.view`, and group 1's `openTeacherTab`.

| If this merged first | Apply | sha256 |
| --- | --- | --- |
| #926 (`f22aa60c6`) | `JOIN-GROUP-1-ON-926.patch` | `01db67b06477e0cbe1d9e2584ea90213db83baef14b07c8daf6bd5ef0329fe8a` |
| group 1 (`14ba2d47c`) | `JOIN-926-ON-GROUP-1.patch` | `d04d15d31b214e09c5bd8e45c4b83b19ad7b31bce345dcfac31c5686b35fccc1` |

On the joined tree: ledger, lint, build and budget exit 0, and 1,124 related platform tests pass.

**Groups 2 and 3** go onto the joined tree with W in code. Their ledger rows do not go on by themselves (main has gained rows in the same files), so they will need cutting again there.
