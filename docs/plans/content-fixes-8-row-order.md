# Content fixes 8: an interval is named in the order the grader reads it

**What reaches students:** the corrected title, at the next site deploy, in assignments already published too. That step is the owner's yes. No score, key or grading rule changes, and nothing is marked again.

- **Patch:** `slice-patches/CONTENT-FIXES-8-ROW-ORDER.patch`, on top of `CONTENT-FIXES-7-AXIS-STEPS.patch`.
- **Finding:** content review, row 26 (`tg-u2-q2`, Algebra I Thanksgiving packet).

## What was wrong

A student who tapped Row 4 and then Row 1 saw the title "Row 4 → Row 1" and typed Δx = −6 and Δy = −90. That work follows the title, but the grader always reads an interval from the smaller x to the larger, so it was marked wrong.

## What changed

The title now runs from the smaller x to the larger, whichever row is tapped first.

| Taps | Title before | Title after |
|---|---|---|
| Row 4, Row 1 | Row 4 → Row 1 | Row 1 → Row 4 |
| Row 1, Row 4 | Row 1 → Row 4 | Row 1 → Row 4 |

**One file more than agreed:** `RepresentationBridge.jsx` had the same title and the same fault, so it is fixed too. No lane holds that file.

Work recorded before the deploy keeps the signs the student typed.

## Proof

- `intervalRowsInGraderOrder.test.mjs` grades the packet's question with the server's grader. Work that follows the title is right in every tapping order. Wrong signs, a swapped rate and a repeated pair stay wrong.
- The packet's question was opened in a browser, at laptop and phone size, and tapped both ways.
- The Representation Bridge's title was checked by the test only, not in a browser.

## Gates

Not yet gated: the full run, lint, build and first load are still to come. The switch ledger passes, and so do the tests that read the changed files.
