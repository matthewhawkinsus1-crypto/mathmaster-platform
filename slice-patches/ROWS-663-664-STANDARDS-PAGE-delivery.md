# The standards page: the class that was chosen, shown whole (rows 663 and 664)

| | |
|---|---|
| Patch | `slice-patches/ROWS-663-664-STANDARDS-PAGE.patch` |
| sha256 | `2ce68d0ee10a200b8c38ba7fcef477f27fc20fb9083b560c514c220330b36341` |
| Goes on | row 480, tree `475cbe368ab9` |
| Resulting tree | `7cc09a5a7b90776ac44fb506816a04e2a1e3178a` |
| For main after #988 | `slice-patches/after-988/`, the last row of its table |
| Switch | none; every teacher who opens TEKS & Mastery, both views |
| Owner | **needs his yes** |

## What was wrong, seen in the made-up school

- **663:** Algebra II, Period 3 chosen. Item Analysis listed 474 questions; 234 were in lessons given to other classes or to nobody.
- **664:** at 1366 wide the Student Matrix was 830 pixels in a 768-pixel box in the new view, so the second standard was cut. The classic view has much less room, and there both were out of sight.

## What a teacher sees now

- **Item Analysis lists the class's own 240 questions,** and the count above it says 240. A lesson stays when it is given to the class, or when one of its students has answered it (one who moved in, a lesson taken back). With no class chosen, all 474 are listed, as before. The class bar and the page's own list of classes do the same. "Export Items" and the item part of "Full JSON" follow the screen.
- **Both standards are whole at 1366, in both views.** The columns are narrower, and the student's panel beside them is 280 pixels wide (up to 370 before).
- **When the table still does not fit,** a line above it says "Slide the table sideways to see every standard." The arrow keys slide it too.

No score, estimate or stored thing changes.

Pictures: `slice-patches/ROWS-663-664-shots/`, before and after, 1366 wide.

## Checks

- New platform test, 5 of 5. New browser walk `standardsPageJourneys.mjs`, 20 of 20; 7 findings with the old source.
- Planted faults caught: answered lessons dropped, given lessons dropped, the class bar not asked, the page's own list not asked, "Full JSON" and "Export Items" each with every lesson, the matrix squeezed on a phone.
- 2,520 related platform tests pass. `teksMathMasterRecord` passes. The new view's parity driver: 24 of 24 at 1366 in light.
- First load, with the changing file names taken out: 0 on sign-in and Student Home, **9 bytes less** on Teacher Home. As built, the names move it by some tens of bytes.
- Lint 0, ledger 0 against row 480's tree, build 0.

## Second cut, after audit eleven

The first cut guessed "one class" from the class ids of the students shown. It guessed wrong when no student held an id, and for a teacher with one class who chose every class. The page is now told which class the class bar has chosen (it was told only the name), and lists every lesson unless a class is chosen. "Full JSON" and "Export Items" are now checked in the browser.

## To know

- **One test was changed:** `accessibilityNamedControls.test.mjs` held the panel at 370 pixels. It now holds 280, as strictly. What it guards, that the matrix is never squeezed out of sight, is now also measured in the browser at five widths.
- In the classic view long names take a second line in the matrix.
- Lessons nobody has answered still say 0%. `TEKS-ITEM-ANALYSIS-NO-FALSE-ZERO` (polish fixes, teacher data) mends that; it applies on top of this.
- `TEKS-ROW-4-BOTH` and `TEKS-OPENS-ON-CLASS-COURSE`, from the same lane, change this file too. Git merges the product file with no conflict, in either order. Their ledger records will need joining. The new walk passes with this and `TEKS-ROW-4-BOTH` together, 20 of 20.
- Row 446's lane has claimed this page on a phone. This adds only the line that says the table slides.

## Not checked

The full suite on this tree, a screen reader, and a class with many standards (the made-up school has two).
