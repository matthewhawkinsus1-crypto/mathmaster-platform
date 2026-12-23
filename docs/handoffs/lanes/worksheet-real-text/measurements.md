# The worksheet PDF today, measured

23 December 2026 (UTC). All 57 lessons in `teacher-import-jsons/`, three exports each, one made-up student. `main` is `e9327740ce0d`. "Stack" is that commit with the worksheet lane's patches 1 to 10 as they stood at `76ef0d97` (tree `057eba053ea3`). **Patches 5 to 11 are being cut again, so the stack's numbers will move.**

## Today's PDFs

| | Made | Pages: total, median, most | Size: median | Size: largest | Characters that can be extracted |
| --- | --- | --- | --- | --- | --- |
| `main`, student sheet | 57 of 57 | 761, 11, 31 | 2.41 MB | 5.82 MB | **0** |
| `main`, teacher copy | 53 of 57 | 868, 16, 37 | 3.20 MB | 7.59 MB | **0** |
| `main`, answer key | 55 of 57 | 573, 10, 22 | 2.92 MB | 6.11 MB | **0** |
| Stack, student sheet | 57 of 57 | 1,149, 17, 46 | 3.78 MB | 9.43 MB | **0** |
| Stack, teacher copy | 57 of 57 | 1,604, 24, 62 | 5.24 MB | 14.16 MB | **0** |
| Stack, answer key | 57 of 57 | 829, 12, 37 | 3.21 MB | 8.94 MB | **0** |

- **Text:** none in any of the 336 files. No fonts, no tags.
- **Sharpness:** each page is one JPEG of 1,632 by 2,112 dots, which is 192 dots per inch at Letter size. The picture shows the same words at 600 dots per inch: today above, real text below.
- **The six that fail on `main`** stop with "taller than one printable page". Worksheet 3 mends that.
- **Time:** the first lesson's student sheet, 28 pages, took 29 seconds on `main` here, because the whole document is copied again for every page.

![Today's page image above, real text below](2026-12-23-print-sharpness.png)

## Found on the way

**The number of pages depends on the screen.** The same sheet laid out at a screen density of 2 instead of 1 came out one or two pages shorter for 10 of 171 sheets. So a page count is compared only at the same density.

## The trial of the recommended way

A throw-away trial, never applied to the product, made all 171 sheets of the stack.

| | Student, median | Teacher, median | Key, median | All 171 |
| --- | --- | --- | --- | --- |
| Page images, today's way | 3.78 MB | 5.24 MB | 3.21 MB | 836.0 MB |
| Page images with hidden text | 3.94 MB | 5.44 MB | 3.36 MB | 863.5 MB |
| The browser's own print | 0.47 MB | 0.60 MB | 0.31 MB | 79.6 MB |
| **Text drawn from the laid-out page** | **0.17 MB** | **0.23 MB** | **0.15 MB** | **32.5 MB** |

- **Reading order:** all 5,187 printed questions had their plain words whole, in order, inside their own question in the tag tree, and all 171 sheets had their questions in order. The check covers the question's own words, not its formulas, choices or answers.
- **Page counts:** the student sheets match today's way on 57 of 57 at the same density. The other two exports were not compared at the same density.
- **Looks:** 383 student pages, one in three, were compared with today's image. Nothing went missing except characters the trial's fonts lack (below). Where the trial had more ink, the four worst pages I looked at were thin lines printing darker.
- **Characters the trial could not draw:** ∛ ∜ ⁻ ⁰ ⁺ ₙ ∪ ∈ ∘ ☐ and an invisible space, 751 times in all. The design has an answer for them.
- **After a second change to the trial,** a character no font has is drawn as a small picture. The same 383 pages then lost nothing, and lost nothing either when every font was withheld (middle student sheet 0.62 MB, largest 1.22 MB).
- **The largest file,** the 48-page teacher copy of Systems of Linear Inequalities, Honors, with the processor slowed four times to stand for a Chromebook: today's way 336 seconds and 14.16 MB; the trial 4.6 seconds to lay out, 1.4 to write, 0.37 MB. One run each. A real Chromebook was not tried.
- **Time to write the file:** 0.1 to 0.4 seconds, after a layout of about 1.5 to 2 seconds.

![The same page on screen, by the trial, and by the browser's print](2026-12-23-three-ways-one-page.png)

## How it was done

Inside the shared sealed rig (`41504acce` or later; `start.sh` ended "proved"). The page opened was a scratch page holding only the product's own worksheet renderer, not the app, so **the button in the app was not pressed.** To save time, the measuring page took the other pages out of the document while each was photographed; for the first lesson's three exports the files were byte for byte the same as without that. Only Chromium was used. No printer, iPad, Chromebook or screen reader was tried. The scripts and the trial stay out of the repository.
