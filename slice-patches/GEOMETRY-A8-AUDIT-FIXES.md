# GEOMETRY-A8-AUDIT-FIXES: delivery note

What audit eight owed and asked on `GEOMETRY-A7-PRINT`, `GEOMETRY-B3-AUDIT-FIXES` and `PRECALCULUS-E2-AUDIT-FIXES`. Behind `NEW_COURSES` and `SHAPES_TOOL`, both **off**.

- **Base:** `3a96ad6f07a9e7ec8a688700562289cba2798150` (the head of NEW-COURSES-BROWSER-CHECKS), tree `350b374a9b8e7d90c4462c6fb26403f0fa2c7bce`.
- **Patch:** `slice-patches/GEOMETRY-A8-AUDIT-FIXES.patch` (4 commits). `git am` on the base gives the same tree.
- **Head commit:** `56de40b82d80a3e0590703af902c9ed1f6048592`; **tree:** `cd7e9ddcbd1efafe4159d3279bfb2f9356a33c68`.
- **sha256:** `9d47aefdf10d6aa20cbeb3a1422cc0abeab3a664b28f1adbf95561a0281afcd8`.

| What it was | Now |
|---|---|
| owed on A7: when a figure reaches 8 or more, the paper's x-axis read "-12.864107", "-10.720089", one over the next, and its lines were not on whole numbers | every number is whole, the same steps on both axes, with room between them. There is a line at every unit for figures reaching up to 14, so each whole-number corner sits where two lines cross; further out, a line every 2, 5, 10 and so on |
| asked on A7: nothing tested that the empty lines do not follow the proof's length | tested: two proofs from the same six statements, one of 2 lines and one of 6, print the same number of empty lines |
| asked on B3: `proofBuilder.mjs` stayed green with the short-window fix taken out | Given and Prove must be readable near the top of the page, not only at its end. Red without the fix |
| asked on B3: the same check failed 3 of 10 runs on a busy machine | it waits up to five seconds for the keyboard. **Part of that was a real fault**, fixed in BLANK-SUBMIT-NEW-COURSES: the keyboard could be left on nothing for good, and waiting would not have hidden that |
| asked on PRECALCULUS-E2: nothing tested that a question's own hint is shown in Corrections | tested |

| Check | Result |
|---|---|
| Printed grids tested | every Shapes test item, the ten of the lesson, 75 from the item maker, and figures reaching 4 to 1,200; student copy and key |
| Browser, `newCourseWorksheet.mjs` | pass, now with figures reaching 8, 10, 14 and 45; it reads every number on the laid-out page: whole, none over another |
| Browser, `proofBuilder.mjs` | pass, beside a full suite |
| Planted faults | 7 of 7 red |
| Off build | all 783 files of `dist/` byte for byte the same (all but Vite's own manifest) |
| Full platform suite | 22,285 tests, 22,283 pass, 0 fail, 2 skipped |
| Switch ledger; lint | exit 0; exit 0 |

Raised only: on paper, a figure moved by only 1 unit has its corner names printed over each other (A on A′). It was so before.
