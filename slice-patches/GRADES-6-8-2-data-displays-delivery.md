# Grades 6 to 8, patch 2: data displays drawn in a question

For audit eight (screens) and audit ten (server). Behind `PATH_DATA_DISPLAYS`, which is **false**.

| | |
|---|---|
| Patch | `slice-patches/GRADES-6-8-2-data-displays.patch` |
| sha256 | `8583b5fcb4944a9e4379a88a1ea4b25d8a243f8d2cebf97fe75f33959654e39a` |
| Base | Patch 1's head, `f92f220c7312` |
| Head, tree | `b1174579080a`, tree `6a86b369894e` |

## Recut on 25 December: these facts replace the ones below

- **Base:** patch 1 of this recut, tree `d282c10ed199`, on `main` `ec2d0ec5700a`.
- **sha256:** `8001ab4d5086a82e67c6d55545f07d03ed3751b1c7cc94ecb2b56f824041ae65`.
- **End tree:** `c2d354ddf4630201f942b027af382aecb5fd7240`. `git am` on the base gives the same tree. 2 commits.
- `main` changed 7 of the questions these drafts replace, so those 7 drafts have a higher version. One sentence now reads "The mode is a poster."
- **Checked on the end of the whole set (patches 1, 2, 3, 5, 6, 7, 8):** 5,358 related tests pass, 0 fail (569 files). Lint, build and the first-load budget pass. The switch ledger, measured from `main`, exits 0 after every patch. The `polish-screens` job: 54 of its 54 checks pass on that end tree.
- **Not run on the recut:** the full platform suite, and the screens by eye. The suite and screen results further down are from the first cut.

## What it does

A My Math Path question can carry a dot plot, box plot, histogram, bar graph or stem-and-leaf plot. It is drawn from the numbers in the question.

- **The server checks the numbers first** (`functions/shared/dataDisplay.mjs`). It refuses a display a student could not read: a value off the scale or between marks, a box plot out of order, bars with a gap, percents that do not add to 100, a bar or histogram count between two lines of the scale.
- **The answer is still a number or a choice**, so no grader changes.
- **Screen reader:** a sentence that says what the display is, and a table with its numbers.
- **Contrast themes:** the drawing and each of its marks are named, so the platform's own stylesheet draws them in the theme's colors. Audit ten found this missing.
- **21 questions wait in `drafts/`** for 6.12D, 6.13A, 7.6G and 7.12A. 17 replace questions that described a display in words, and 4 are new. They are in neither bank.

**Circle graphs** (part of 7.6G) are a later patch: `GRADES-6-8-5-circle-graphs`.

## With the switch off

- The server refuses a question that carries a display, and neither bank holds one.
- **The browser build is byte for byte patch 1's**, all 783 files, with the build stamp held fixed. First load is the same.

## Proof

- `tests/platform/pathDataDisplays.test.mjs`: 31 tests. Each answer is worked out from the drawing's own numbers and sent to the real server grader.
- **The picture is held to its numbers.** The test reads each mark against the numbers printed on its own axis, on 8 draws of each question: every line of a box plot, the top and foot of each bar, each dot, and the key of a stem-and-leaf plot.
- **Planted faults:** 16 of 16 turned a test red. Then 7 of 7 more, including the four audit eight planted (median line, whisker, bars at half height, stem-and-leaf key). Then 3 of 3 for the contrast theme names.
- **Screens** looked at with the switch on: 1366x768, 390 wide, dark, and 390 wide with text at 1.5 times. I also looked at a dot plot, box plots, a histogram and a bar graph in a dark and a light contrast theme. No sideways scroll and no words on top of each other.
- **Suite:** 22,142 pass, 0 fail, 2 skipped. **Lint** and the **ledger** exit 0.

## For whoever lands it

This patch and patch 3 each add lines to `vite.config.js`. Audit eight found that they clash there once the teacher guides are on `main`. Keep both sides. I can recut both when that lands.

## To turn it on

The steps are in `docs/handoffs/lanes/grades-6-8-tools.md`.
