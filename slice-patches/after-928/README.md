# The two sets, cut for the main that has #928

**Use these once #928 has landed.** They go on tree `445bad634391742b8f6531410eb36d2df9c73d2a`: main `df50a21a8` with the finished merge of #928 (`a357de9205a7`). If main's tree is not that one when #928 lands, they need another look first. Apply in order with `git am`.

| File | sha256 | Tree after it |
|---|---|---|
| `1-THE-TWELVE.patch` | `020ef78f1da6cd29e9087c79240f441f7b85338215e54d46ac3e2f0905080ea5` | `8ca65835cfde0de072ea16fe231af63afdffb820` |
| `2-THE-LATER-SET.patch` | `fce171b7d88e13fab12e6523240620740cfe899f6710c9014043f3c86109e895` | `e0d8ccae1541e112878fb86dfb5995cb15218709` |
| `3-PATH-CLAIMS-NO-RECENT-WORK.patch` | `c5d4696841850e4a9ad9ca2e6fe2c471ad0b5f11ba54164bbb2b79062c70d936` | `70a8f47d4f72032abf7391db3737cced350b1ec7` |
| `4-NOT-REACHED-IS-NOT-REVIEW.patch` | `4172ae4c73cdac02e5fbe33e8990c94a7bbeb6dcbdd70bc79479e5f01cdd15b0` | `0007d11f4a0c1805b34aecf19ef1da42d87a1811` |

They come from `main-df50a21a8/`, which audit nine took. The five joins described there are kept. Files 3 and 4 land only with the owner's own yes to their merge.

**Second cut, 24 December.** Two browser checks failed on the first cut (trees `fb5f0b723512`, `e8e6afb80daa`, `cc5045b7f85a`). One line changed in each check, and nothing in the product:

- **`publishedComesFirstJourneys.mjs`, file 1:** it looked for the Google Classroom words of #960, which main does not have yet. It now looks for main's words. The join with #960 changes both.
- **`gradebookTableJourneys.mjs`, file 2:** it read every `th` as a column head, and #928 makes each student's name a row heading. It now reads the heads of the table (`thead th`), which are the same ones as before.

## File 4: a skill the class has not reached

The owner's words (Q451): "Extra practice" takes the place of the label "Review" for a skill the class has not reached. It shows on the week's card, at the head of the practice, on the page that ends it, and on the teacher's view of the student's profile. A skill the class has covered is still "Review".

- The rule is the week's own timing for the skill: `ahead`. Grades 6 to 8 have no calendar, so there it is every skill but the current ones.
- The practice opens under the label on its card. The server and what is stored do not change.
- A week already given keeps its labels; a student sees the new one from their next week.
- Not changed: a check on an old skill that the server cannot confirm is due still becomes "Review". That is a skill the student knows.

**First load:** 87 bytes more for students and for teachers before compression. As downloaded: student Home 9 more, teacher Home 20 fewer, sign-in 4 more. This waits for the owner's yes by number.

![The week and the practice, before and after](../pictures/not-reached-is-not-review.jpg)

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
| Ledger: 1 against #928's tree, 2 against 1, 3 against 2, 4 against 3 | Exit 0 each |
| Lint, build on each tree; color check on the last | Pass |
| 1,313 tests: those the sets change, and those that read the joined files | Pass |
| #928's own accessibility check, on the last tree | 24 of 24 pass |
| Added and removed lines, against `main-df50a21a8/` | The same but for #928's edits above |
| 1,973 tests around My Math Path, on file 4 | Pass |
| File 4's browser check | Passes; 4 findings on the old code |
| The two mended checks and file 3's, on file 4's tree | Pass |
| `assignmentChromeJourneys.mjs` with its second server, on file 4's tree | Passes |
| Full platform run | Not yet: it waits for #928 to land |

**First load, as downloaded, against #928's tree.** All four files: teacher Home 405 more, student Home 172 fewer, sign-in 8 more. Files 1 to 3: teacher Home 425 more, student Home 181 fewer, sign-in 4 more. With files 1 and 2 only: teacher Home 399 more, student Home 198 fewer, sign-in 1 more.
