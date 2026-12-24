# Set B, files 5 to 11: the owner's words of 24 December 2026

Lands right after set A. **It replaces `after-928/land/B-FILES-5-TO-7.patch` and both files in `after-928/next-two/`.** Apply with `git am`.

| | |
|---|---|
| File | `B-FILES-5-TO-11.patch`, 7 commits |
| sha256 | `ef8d3cc98643d8ba2e00fdb98bb143b16d662919a14703d11798352377a12cdb` |
| Base | main after set A, tree `c8c7f3daa0b0b8f90c34019446260c81ce04a128` (with #988's added line) |
| Tree after it | `52da6041248242550d7757b7f66fe9b36b5a1eda` |

| File | What a user sees | Owner |
|---|---|---|
| 5 | The "Foundation gaps" tile, which always said 0, is gone from the Learning Profile and the Path Simulator | Q460 |
| 6 | The case review's timeline leaves a lesson out until it opens | Q462 |
| 7 | "...and completed 2. Of the 9 assigned, 6 are still open and 1 is not open yet." | Q461, Q467 |
| 8 | "The 4 questions answered so far were delivered exactly as authored.", each question counted once. With one: "The 1 question answered so far was delivered exactly as authored." | Q477 |
| 9 | Every printed page of a case review has the title, the student's name and ID, and the page number | Q478 |
| 10 | "...its category and weight are set in the official gradebook, not in MathMaster." | Q481 |
| 11 | The list at the foot of the new Home is called "Waiting for you" | Q474 |

Since audit nine read 5 to 9: file 7's sentence, file 8's sentence (and its comment moved to where it belongs), the notes, and the ledger. 5, 6 and 9 have no change in code. 10 and 11 are new.

| Check, on tree `52da60412482` | Result |
|---|---|
| Ledger from set A: after each of the seven, and across all | Exit 0 |
| Lint; color check; build; first-load budget | No errors; pass; builds; within baseline |
| First load over set A, as downloaded | Sign-in 4 fewer, student Home 175 fewer, teacher Home 166 fewer |
| 315 related platform tests | Pass; the new ones fail on the old code |
| Browser checks | Running |
| Full platform run | Running |
