# Grades 6 to 8, patch 2: data displays drawn in a question

For audit eight (screens) and audit ten (server). Behind `PATH_DATA_DISPLAYS`, which is **false**.

| | |
|---|---|
| Patch | `slice-patches/GRADES-6-8-2-data-displays.patch` |
| sha256 | `ad03d5d3c4890baa42a6506b5e93ce9026a7eff7c10845f83da1adbec6055c65` |
| Base | Patch 1's head, `1bc09e428ef2` |
| Head, tree | `434d64aef540`, tree `a72aa54e2779` |

## What it does

A My Math Path question can carry a dot plot, box plot, histogram, bar graph or stem-and-leaf plot. It is drawn from the numbers in the question.

- **The server checks the numbers first** (`functions/shared/dataDisplay.mjs`). It refuses a display a student could not read: a value off the scale or between marks, a box plot out of order, bars with a gap, percents that do not add to 100, a bar or histogram count between two lines of the scale.
- **The answer is still a number or a choice**, so no grader changes.
- **Screen reader:** a sentence that says what the display is, and a table with its numbers.
- **21 questions wait in `drafts/`** for 6.12D, 6.13A, 7.6G and 7.12A. 17 replace questions that described a display in words, and 4 are new. They are in neither bank.

**Not built:** circle graphs, which are part of 7.6G. The brief's list does not name them.

## With the switch off

- The server refuses a question that carries a display, and neither bank holds one.
- **The browser build is byte for byte patch 1's**, all 783 files, with the build stamp held fixed. First load is the same.

## Proof

- `tests/platform/pathDataDisplays.test.mjs`: 31 tests. Each answer is worked out from the drawing's own numbers and sent to the real server grader.
- **The picture is held to its numbers.** The test reads each mark against the numbers printed on its own axis, on 8 draws of each question: every line of a box plot, the top and foot of each bar, each dot, and the key of a stem-and-leaf plot.
- **Planted faults:** 16 of 16 turned a test red. Then 7 of 7 more, including the four audit eight planted (median line, whisker, bars at half height, stem-and-leaf key).
- **Screens** looked at with the switch on: 1366x768, 390 wide, dark, and 390 wide with text at 1.5 times. No sideways scroll and no words on top of each other.
- **Suite:** running; the result will be added here. **Lint** and the **ledger** exit 0.

## For whoever lands it

This patch and patch 3 each add lines to `vite.config.js`. Audit eight found that they clash there once the teacher guides are on `main`. Keep both sides. I can recut both when that lands.

## To turn it on

The steps are in `docs/handoffs/lanes/grades-6-8-tools.md`.
