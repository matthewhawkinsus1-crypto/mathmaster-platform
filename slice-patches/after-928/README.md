# The two sets, cut for the main that has #928

**Use these once #928 has landed.** They go on tree `445bad634391742b8f6531410eb36d2df9c73d2a`: main `df50a21a8` with the finished merge of #928 (`a357de9205a7`). If main's tree is not that one when #928 lands, they need another look first. Apply in order with `git am`.

| File | sha256 | Tree after it |
|---|---|---|
| `1-THE-TWELVE.patch` | `229047360e35b840845a25d9a1005de5e58034a390113dfbe215f7324bb3b623` | `809a06c17773fc062455d0e6302bfa05b7343a43` |
| `2-THE-LATER-SET.patch` | `fce171b7d88e13fab12e6523240620740cfe899f6710c9014043f3c86109e895` | `7fabe6356599d13ef3c24da34d193f7250a2e58a` |
| `3-PATH-CLAIMS-NO-RECENT-WORK.patch` | `c5d4696841850e4a9ad9ca2e6fe2c471ad0b5f11ba54164bbb2b79062c70d936` | `a3c62af4cfc32ac5fdbebfedcb9e3a915ef0b97f` |
| `4-NOT-REACHED-IS-NOT-REVIEW.patch` | `4172ae4c73cdac02e5fbe33e8990c94a7bbeb6dcbdd70bc79479e5f01cdd15b0` | `9d182d49fe1edf5884f454735495f15be7abe61e` |

They come from `main-df50a21a8/`, which audit nine took. The five joins described there are kept. Files 3 and 4 have the owner's yes to merge (Q458), after files 1 and 2, on a clean full run and green checks.

**Second cut, 24 December.** Two browser checks failed on the first cut (trees `fb5f0b723512`, `e8e6afb80daa`, `cc5045b7f85a`). One line changed in each check, and nothing in the product:

- **`publishedComesFirstJourneys.mjs`, file 1:** it looked for the Google Classroom words of #960, which main does not have yet. It now looks for main's words. The join with #960 changes both.
- **`gradebookTableJourneys.mjs`, file 2:** it read every `th` as a column head, and #928 makes each student's name a row heading. It now reads the heads of the table (`thead th`), which are the same ones as before.

**Third cut of file 1, 24 December.** One line in `demoPathNamedJourneys.mjs`: #928 keeps the old screen up until the new one arrives, and the check pressed "Students" in the side menu instead of in the demo. Files 2 to 7 are the same bytes as in the cut before; only the trees after them move, by that one line.

**How they land.** File 1, then file 2, then files 3 and 4 together, each opened once the one before is on main. The switch ledger passes for each of those steps. It does not pass for files 1 and 2 in one pull request, or for all seven in one: three changes touch the same places as a change in the file before, so their records would have to be written again first.

**Audit nine, 24 December.** All 71 changed teacher browser checks ran on the first cut's last tree. The four that did not pass are the three mended ones and `assignmentChromeJourneys.mjs`, which passes with its second server. Files 3 to 7: TAKE. Files 1 and 2: nothing else owed but a clean full run.

## File 4: a skill the class has not reached

The owner's words (Q451): "Extra practice" takes the place of the label "Review" for a skill the class has not reached. It shows on the week's card, at the head of the practice, on the page that ends it, and on the teacher's view of the student's profile. A skill the class has covered is still "Review".

- The rule is the week's own timing for the skill: `ahead`. Grades 6 to 8 have no calendar, so there it is every skill but the current ones.
- The practice opens under the label on its card. The server and what is stored do not change.
- A week already given keeps its labels; a student sees the new one from their next week.
- Not changed: a check on an old skill that the server cannot confirm is due still becomes "Review". That is a skill the student knows.

**First load:** 87 bytes more for students and for teachers before compression. As downloaded: student Home 9 more, teacher Home 20 fewer, sign-in 4 more. The owner said yes (Q458), and yes to merging files 3 and 4 together after the two sets.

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
| Full platform run on all seven files together (tree `e1edfef2ee49`), by audit nine | Clean: 23,087 run, 23,085 pass, 0 fail, 2 skipped |
| Full platform run of files 1 to 3 as first cut (tree `cc5045b7f85a`), by audit nine | Clean: 23,079 run, 23,077 pass, 0 fail, 2 skipped |
| Full platform run of files 1 and 2 as first cut for main `df50a21a8`, without #928 (tree `1f1fe818c867`) | Clean: 23,075 run, 23,073 pass, 0 fail, 2 skipped. Tool tests 2,035 of 2,035 |

**First load, as downloaded, against #928's tree.** All four files: teacher Home 405 more, student Home 172 fewer, sign-in 8 more. Files 1 to 3: teacher Home 425 more, student Home 181 fewer, sign-in 4 more. With files 1 and 2 only: teacher Home 399 more, student Home 198 fewer, sign-in 1 more.
