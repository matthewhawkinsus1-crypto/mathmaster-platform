# The two sets, cut for the main that has #928

**Use these once #928 has landed.** They go on tree `445bad634391742b8f6531410eb36d2df9c73d2a`: main `df50a21a8` with the finished merge of #928 (`a357de9205a7`). If main's tree is not that one when #928 lands, they need another look first. Apply in order with `git am`.

| File | sha256 | Tree after it |
|---|---|---|
| `1-THE-TWELVE.patch` | `fe95fb4f24b3d2f0ccfd512ff29d2b820ccc70016b1f7903e78bf7cd94f652f8` | `fb5f0b7235125288cbce249af096d38314ac8139` |
| `2-THE-LATER-SET.patch` | `80bf209bdc59469c4be8881220bf84d6322de2bf6919766c39dd7e746483718e` | `e8e6afb80daad8cdd332a2c5036ee63eb109ec5c` |
| `3-PATH-CLAIMS-NO-RECENT-WORK.patch` | `5b63178266c7498f226c134bc9a060f82b7dd626d0c7cc1faebd2839db9c83e5` | `cc5045b7f85a7fde64ed049182cf0df56f9391e1` |

They come from `main-df50a21a8/`, which audit nine took. The five joins described there are kept. File 3 lands only with the owner's own yes to its merge.

## The joins with #928

File 1: ledger records only. File 2, four product files:

1. **`GradebookAssignmentBar.jsx`:** both sides added to the React import line; it holds both.
2. **`LoginScreen.jsx`:** both sides added a line at the same place; both are kept.
3. **`gradebookTabView.jsx`:** both sides changed the same long lines, merged word by word with no conflict. What is left on top of the later set is #928's own change: the student's name as a row heading, the keyboard's place on opening and closing a student, and the button's name.
4. **`LessonPreflightModal.jsx`:** the later set moves the title and dates to the top of the step. #928's `boxProblem` on four of those boxes moved with them.

File 3: none.

## Checks

| Check | Result |
|---|---|
| Ledger: 1 against #928's tree, 2 against 1, 3 against 2 | Exit 0 each |
| Lint, build on each tree; color check on the last | Pass |
| 1,313 tests: those the sets change, and those that read the joined files | Pass |
| #928's own accessibility check, on the last tree | 24 of 24 pass |
| Added and removed lines, against `main-df50a21a8/` | The same but for #928's edits above |
| Full platform run | Not yet: it waits for #928 to land |

**First load, as downloaded, against #928's tree, all three files:** teacher Home 425 more, student Home 181 fewer, sign-in 4 more. With files 1 and 2 only: teacher Home 399 more, student Home 198 fewer, sign-in 1 more.
