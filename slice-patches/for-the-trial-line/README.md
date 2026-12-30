# One small patch for the trial line, after the new student view's patches (34 to 45)

Tests and CI only: no line of the app, nothing a user sees. **It moves a workflow step, so it may need the owner's yes by number, as Q746 does.** **Audit eleven: TAKE** (its page, round 136). The polish fixes lane: no clash, 30 December.

`NEW-STUDENT-VIEW-PLACES-CI-JOB-AND-HIDE-CORNER.patch`, sha256 `7465da43ae5c466d758e1c5d637e634eb82704f5eff241928eb12cfedaabdbbf`, plain `git apply --index`.

**1. The Places step moves from `pass3-student-screens` to the end of `student-runtime-3`.** Both jobs stop at 35 minutes.

| Job | Before | After |
| --- | --- | --- |
| `pass3-student-screens`: 23 to 25 minutes on `main` `7ee7fe4b1`; Grades (34) about 1, Places (36) about 7, the screens check (Q746) about 2 | about 33 to 35 | about 26 to 28 |
| `student-runtime-3`: 10.6 minutes on `main` `7ee7fe4b1` | 10.6 | about 18 |

The step times are from one run in this lane's container (78, 419 and 101 seconds), not from CI. The Frame and Question checks also grow a little with 35 to 44; that is not counted.

**2. `newStudentViewScreens.mjs` checks that "Hide" is in the corner of the grade card on a phone's Home.** Audit eleven found that nothing held it. No CI job runs this file until Q746 lands.

**Trees**, on `claude/lane-after-release-set` `b838b7303` with its list from 02 on:

| On top of | Tree before | Tree after |
| --- | --- | --- |
| 44 | `d80d67c0953138e634265c7a3252c270b80a82c8` | `299b563c23e218217b952f358ac8d019d40140d0` |
| 45 | `8637924b53db97fbf1eb1a6b3631d41aaba6eddd` | `d728a7b417e7717335715c44e3beb4738fd79ed9` |
| 53 | `9316596a852a8ac5155d48afb19880b0f5619e11` | `b380044beb85ee603751858e559147a976a4039a` |
| 53 and Q746's patch, in either order | | `0456208e778356dd8f1bfa41d345671757b40f12` |

**Run on the tree after 53:** the Screens, Places, Grades and Frame browser checks pass; 560 of 560 tests in the files that name the workflows or these drivers; the corner's CSS rule removed, the new check goes red and nothing else does. **Not run:** the whole suite, CI itself.
