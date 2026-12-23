# GEOMETRY-C2-DRAWING-LOOKS: delivery note

A browser check of the geometry diagrams in every theme and on paper, on top of `GEOMETRY-C-DRAWINGS`. **Tests only: no product file changes.** Nothing in the drawings needed fixing.

- **Base:** `1f445336ba861bbd77d6eeaf532c6883f2b25be6` (the head of GEOMETRY-C), tree `d3e06851cab72c8c21b31fa7329ebcacb88ca6a1`.
- **Patch:** `slice-patches/GEOMETRY-C2-DRAWING-LOOKS.patch` (1 commit). `git am` on the base gives the same tree.
- **Head commit:** `4e32cfaf457b16533bd2625997e049b246b1e79e`; **tree:** `d99d98965b0d23e971b48a7ef59b9a44cac45467`.
- **sha256:** `62787c03604e660285d0bf602656a0dd114443da535c8e8377a21a546a7c15da`.

`tests/browser/diagramLooks.mjs`, on a dev server with the courses on. The nine diagrams on an answer-box question, and one on a proof, at 1366x768 and 390x844. It fails under 3 to 1 for a line, 4.5 to 1 for a label, a label under 11 px, or a page that scrolls sideways. `SHOTS=<folder>` writes the pictures; I looked at them.

| Look | Lines and labels against the board | Smallest label |
|---|---|---|
| Light | 16.1 to 1 | 15 px |
| Dark | 15.3 to 1 | 15 px |
| High-contrast support | 16.1 to 1 | 15 px |
| Contrast theme (forced colours), dark and light | 21 to 1 | 15 px |
| Printed: student, answer key, teacher copy | every line and label is dark ink on white, read from the picture inside the PDF, whichever theme the teacher uses | |

| Check | Result |
|---|---|
| Planted faults | 3 of 3 red: a fixed line colour, the theme's colour reaching the paper, 9 px labels |
| Full platform suite | 22,154 tests, 22,152 pass, 0 fail, 2 skipped |
| Switch ledger, lint | exit 0, exit 0 |

Seen while looking, not in this patch: a printed proof had its picture but none of its lines (`GEOMETRY-A7-PRINT` fixes it), and on main a teacher in the dark theme prints a worksheet title that is almost white on white (in the polish notes).
