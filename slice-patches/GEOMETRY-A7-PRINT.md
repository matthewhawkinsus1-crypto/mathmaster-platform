# GEOMETRY-A7-PRINT: delivery note

The printed worksheet shows what a proof and a figure to move ask, and a key shows the answer. Behind `NEW_COURSES` (proofs) and either switch (Shapes on the Plane), which ship **off**. On top of `GEOMETRY-A6-SHAPES-SWITCH`.

- **Base:** `30ce9a4750bd3febf3d987c5f50a79153dc6e0f6` (the head of GEOMETRY-A6), tree `328b87835be370855e6f5a2ede8dffdbb5ca2e82`.
- **Patch:** `slice-patches/GEOMETRY-A7-PRINT.patch` (2 commits). `git am` on the base gives the same tree.
- **Head commit:** `7ad3f5d6cb5d1d4ff3206282816576c32fa2617e`; **tree:** `06c806b6f93ee17dad373a477db9bc1a3d4cb4b2`.
- **sha256:** `99d77211a4a694d912ba3d127e8e5a08df91955e50fb5ee4e4147bd764b90b2f`.

## Why

"Put the lines of this proof in an order that works" printed with no lines. A figure to move printed with no grid. A key printed no answer for either.

## What prints now

| Question | Student's copy | Key and teacher copy |
|---|---|---|
| Write a proof | given, prove, the statements and reasons to choose from, empty numbered lines | one right proof in the table |
| Put in order | the lines, in the screen's mixed order, with an empty Order column | the order filled in |
| Which lines it uses | the lines, with the asked ones empty | the numbers filled in |
| Place an image | the moves, the given figure on a grid | both figures, and the coordinates |
| Name the moves, write the rule | both figures on a grid | the moves or the rule |

- No student copy holds an answer; tests check it. The order a key prints is graded right by the server's grader.
- **Correction, 2026-12-23 (audit ten):** not for every proof. When a step follows two ways for the same reason, a "put in order" key can leave a line without a number. PRECALCULUS-E2-AUDIT-FIXES fixes it, so it must be in before the courses are turned on.
- A question must fit on one page, or the whole export stops. A proof with more than eight statements prints a smaller picture, and one with no room for all its empty lines says "If you need more lines, use the back of the page."

## What ran

| Check | Result |
|---|---|
| Off build against main with the three other lanes' patches PRECALCULUS-E names | all 782 files byte for byte the same (all but Vite's own manifest) |
| Full platform suite | 22,245 tests, 22,243 pass, 0 fail, 2 skipped |
| Switch ledger, lint | exit 0 (every hunk box (b)), exit 0 |
| Planted faults | 21: 20 red; the other takes the outer switch off while the inner ones stay, and changes nothing printed |
| Browser (`tests/browser/newCourseWorksheet.mjs`) | the real PDF, 19 questions in all three copies: made, no table word cut off, every corner named inside its grid. I looked at the pages |

## Not done

- The new words on paper are not seen by the owner yet: "Statements to choose from", "Reasons to choose from", "The table shows one right proof. Another can be right too.", "The table shows the lines each step uses.", "Other moves can be right too." and the line about the back of the page.
- A proof of twelve very long lines can still be taller than a page. The export then says which question, as it does for any question today.
- On a key, a corner's letter can cover a number on the axis.
