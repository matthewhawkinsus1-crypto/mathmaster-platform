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

Next, in scratch until the integrator has checked the design: the frame and the page reader.

## Verdicts received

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
