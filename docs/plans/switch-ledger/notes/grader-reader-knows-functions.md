# GRADER-READER-KNOWS-FUNCTIONS: the boxes

Every hunk this patch adds under `functions/` is box **(d), a fix**, with no switch. The polynomial reader took `sin(2x)` as s·i·n·2x, so `2sin(x)`, `2log(x)` for `log(2x)` and `yln(x)` for `ln(xy)` were marked right.

Marks move one way, from right to wrong, with one exception: `sin^2(x)` and `sin(x)^2` now match in the two opt-in readers. No stored work is regraded. The owner's yes is asked at the merge.

**After the audit of the second cut:** the same boxes. A name without brackets is now read in any capitals, `exp`, `abs` and the roots are read without brackets, and letters round a name stay letters (`xy sin xy`). Without these, right answers that main accepts became wrong.
