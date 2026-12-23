# Lane: printed worksheets as real text

Branch `claude/lane-worksheet-real-text`, from `main` at `e9327740ce0d`. Newest first.

## 23 December 2026 (UTC): version 3 of the design

- **Corrected:** the first measurements left out the site's stylesheet. Measured again; `main`'s page counts now match the audit's.
- **Changed:** the sheet is laid out in a private frame, so theme, text size and window no longer move or recolour it. A page that cannot be read becomes today's image. The image way stays.
- **For the owner:** the title and headings change font. Picture in the design.
- **Closed since:** true screen density moves no page break on any of 171 sheets, and no sheet is longer than today. Both causes are in the design.

Design: `docs/plans/2026-12-23-worksheet-real-text.md`. Measurements: `worksheet-real-text/measurements.md`.

## Ready

| Patch | Cut on | Tree after | sha256 | What ran |
| --- | --- | --- | --- | --- |
| `slice-patches/PAPER-1-WRITER.R2.patch`, the PDF writer and its fonts, called by nothing | `main` `2e9ff54b9927` | `4fff3dbd169b77f0647a3af66d489c1a4a303e8f` | `64dd7fcb978956751cab3c3c9b134b1cc41052fb36dd8e8f6afb74cb366775eb` | In `slice-patches/README.md`. Full suite: 22,200 tests, 22,196 pass, 0 fail, 4 skipped |

**In scratch, on the worksheet lane's tree `ac2f9de250e4` (patch 12):** all 171 sheets break exactly as today, with no page falling back. The whole-file fallback was tried on one lesson, once with no frame and once with the writer broken: today's 12-page image PDF came out both times.

**The tests for the next patches are written ahead** (`worksheet-real-text/tests-ahead/`, as text, so that no job runs them). They make every PDF in Chromium and read it back. Run in scratch on the same tree, with the frame and page reader and the lessons' real titles:

- **171 sheets, 3,695 pages, all pass:** every word is seen where it stood, every question is read out in order, every page breaks as today, no page is a picture, and no student sheet holds an answer. The answers come from the stored questions.
- **The same file or the same words in the same places** in the dark theme, a narrow window, bigger text, a true density of 1.25 and 2, and as the first PDF with slow fonts, on three sheets.
- **Names and signs no font has,** in words, beside formulas and in a table's cells; no fonts at all; one page that cannot be read; and the whole of it failing.
- **19 planted faults, each red,** among them a stored answer put in a formula's spoken words, its copied words, white ink and the title.
- **First load with all of it called:** 0 bytes on the three.
- **`questionFigures.mjs`,** the only CI browser check found that draws the sheet: exit 0 without and with it. No CI browser check presses the print button today.

They found two faults in my own work: the wider heading font moved questions once real titles were used (mended), and my first leak check excused any answer the sheet's own model held (mended).

The frame and the page reader are saved as text in `worksheet-real-text/NOT-A-PATCH-design-not-cleared/`. They are not offered until both leads have cleared the design. How the print check could be split for CI, with times: `worksheet-real-text/tests-ahead/README.md`.

## Verdicts received

- **07:46, lanes lead:** `PAPER-1-WRITER.R2.patch` is audited TAKE and logged; the audit's own suite matched.
- **05:29, lanes lead:** way B accepted in principle.
- **05:37, audit, version 1 (`f16ab5f176f8`):** CONFIRMED WITH GAPS, seven gaps. All ruled into the design by the lead.
- **05:42, audit, version 2 (`bc42c6f84d9a`):** CONFIRMED WITH GAPS. The lead: red tests and the unwired writer may start; nothing is wired or offered until version 3 is checked.
- **06:15, audit, version 3 (`85280679dab8`):** CONFIRMED, with four things the patches must show.
- **06:18, audit, the writer (`723433dfe721`), first read:** leaning TAKE WITH CHANGES. All its points are in PAPER-1.
- **06:58, audit, `PAPER-1-WRITER.patch` (`d1921eaa`):** TAKE WITH CHANGES, one fault. Mended in R2.
- **07:07, audit, `PAPER-1-WRITER.R2.patch` (`64dd7fcb`, tree `4fff3dbd169b`):** TAKE, subject to its own full suite, still running. It agrees the checker's 13 lines are false. For the page reader's patch it asks for three things now only in scratch: the whole-file fallback, a repeatable check that page breaks match today's, and a character no font has inside a table.
## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Teacher copy of Rational Exponents, warm-up question 1, with the worksheet lane's patches 1 to 10 | The answer to x⁵ · x³ = x^? prints as "x?8": the question mark is not raised, and the answer runs into it. Parts a and b also print "x?" where part c has the mark raised | yes | teacher; parts a and b also student | the answer line is "x^5 · x^3 = x^?: 8"; `src/platform/resources/assignmentWorksheetPdf.js`, `appendPrinted` and the answer box (the worksheet lane's). Not checked on `main` | built-in lesson L3_Rational_Exponents, made-up student "Sam Example" |
| Any worksheet PDF from a long lesson | A long wait: 29 seconds for 28 pages here | yes | student, teacher | `src/platform/resources/assignmentWorksheetPdf.js`, `generateAssignmentWorksheetPdfBlob`, on `main` | built-in lesson District_DOL1_Technology_Graph_Analysis_Review |
| Any worksheet PDF | Page counts can differ by a page or two between two computers with different screens | no | student, teacher | same file, `buildPages` | ten built-in lessons |
