# The standards page: the class that was chosen, shown whole (rows 663 and 664)

| | |
|---|---|
| Patch | `slice-patches/ROWS-663-664-STANDARDS-PAGE.patch` |
| sha256 | `c96e071b6e84ce97e4f3427ff0706cefcfd66caa8803db15952a15da3949d766` |
| Goes on | row 480, tree `475cbe368ab9` |
| Resulting tree | `da53f65c0691bfc7bc80aad00aba9b6b2ec9372d` |
| Switch | none; every teacher who opens TEKS & Mastery, both views |
| Owner | **needs his yes** |

## What was wrong, seen in the made-up school

- **663:** Algebra II, Period 3 chosen. Item Analysis listed 474 questions; 234 were in lessons given to other classes or to nobody.
- **664:** at 1366 wide the Student Matrix was 830 pixels in a 768-pixel box in the new view, so the second standard was cut. The classic view has much less room, and there both were out of sight.

## What a teacher sees now

- **Item Analysis lists the class's own 240 questions,** and the count above it says 240. A lesson stays when it is given to the class, or when one of its students has answered it (one who moved in, a lesson taken back). With every class chosen, all 474 are listed, as before. "Export Items" and the item part of "Full JSON" follow the screen.
- **Both standards are whole at 1366, in both views.** The columns are narrower, and the student's panel beside them is 280 pixels wide (up to 370 before).
- **When the table still does not fit,** a line above it says "Slide the table sideways to see every standard." The arrow keys slide it too.

No score, estimate or stored thing changes.

Pictures: `slice-patches/ROWS-663-664-shots/`, before and after, 1366 wide.

## Checks

- New platform test, 4 of 4. New browser walk `standardsPageJourneys.mjs`, 17 of 17; 6 findings with the old source.
- Four planted faults caught: every lesson for one class, answered lessons dropped, the given lessons dropped, the matrix squeezed on a phone.
- 1,627 related platform tests pass. `teksMathMasterRecord` passes. The new view's parity driver: 24 of 24 at 1366 in light.
- First load: **0 bytes** on sign-in, Student Home and Teacher Home with the changing file names taken out (+7, +2 and +14 as built).
- Lint 0, ledger 0 against row 480's tree, build 0.

## To know

- **One test was changed:** `accessibilityNamedControls.test.mjs` held the panel at 370 pixels. It now holds 280, as strictly. What it guards, that the matrix is never squeezed out of sight, is now also measured in the browser at five widths.
- In the classic view long names take a second line in the matrix.
- Lessons nobody has answered still say 0%. `TEKS-ITEM-ANALYSIS-NO-FALSE-ZERO` (polish fixes, teacher data) mends that; it applies on top of this.
- `TEKS-ROW-4-BOTH` and `TEKS-OPENS-ON-CLASS-COURSE`, from the same lane, change this file too. `git apply` refuses them on top of this, but git merges the product file with no conflict. Their ledger records will need joining.
- Row 446's lane has claimed this page on a phone. This adds only the line that says the table slides.

## Not checked

The full suite on this tree, a screen reader, and a class with many standards (the made-up school has two).
