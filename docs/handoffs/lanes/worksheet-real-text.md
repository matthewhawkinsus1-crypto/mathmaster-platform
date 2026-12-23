# Lane: printed worksheets as real text

Branch `claude/lane-worksheet-real-text`, from `main` at `e9327740ce0d`. Newest first.

## 23 December 2026 (UTC): version 3 of the design

- **Corrected:** the first measurements left out the site's stylesheet. Measured again; `main`'s page counts now match the audit's.
- **Changed:** the sheet is laid out in a private frame, so theme, text size and window no longer move or recolour it. A page that cannot be read becomes today's image. The image way stays.
- **For the owner:** the title and headings change font. Picture in the design.
- **Known short:** screen density still moves one question on one of nine sheets; 4 of 171 sheets are a page longer.

Design: `docs/plans/2026-12-23-worksheet-real-text.md`. Measurements: `worksheet-real-text/measurements.md`.

## Ready

No patch yet. By the lead's ruling the red tests and the PDF writer may start, called by nothing.

## Verdicts received

- **05:29, lanes lead:** way B accepted in principle.
- **05:37, audit, version 1 (`f16ab5f176f8`):** CONFIRMED WITH GAPS, seven gaps. All ruled into the design by the lead.
- **05:42, audit, version 2 (`bc42c6f84d9a`):** CONFIRMED WITH GAPS. The lead: red tests and the unwired writer may start; nothing is wired or offered until version 3 is checked.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Teacher copy of Rational Exponents, warm-up question 1, with the worksheet lane's patches 1 to 10 | The answer to x⁵ · x³ = x^? prints as "x?8": the question mark is not raised, and the answer runs into it. Parts a and b also print "x?" where part c has the mark raised | yes | teacher; parts a and b also student | the answer line is "x^5 · x^3 = x^?: 8"; `src/platform/resources/assignmentWorksheetPdf.js`, `appendPrinted` and the answer box (the worksheet lane's). Not checked on `main` | built-in lesson L3_Rational_Exponents, made-up student "Sam Example" |
| Any worksheet PDF from a long lesson | A long wait: 29 seconds for 28 pages here | yes | student, teacher | `src/platform/resources/assignmentWorksheetPdf.js`, `generateAssignmentWorksheetPdfBlob`, on `main` | built-in lesson District_DOL1_Technology_Graph_Analysis_Review |
| Any worksheet PDF | Page counts can differ by a page or two between two computers with different screens | no | student, teacher | same file, `buildPages` | ten built-in lessons |
