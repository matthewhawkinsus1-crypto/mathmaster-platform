# Lane: printed worksheets as real text

Branch `claude/lane-worksheet-real-text`, from `main` at `e9327740ce0d`. Newest first.

## 23 December 2026 (UTC): measured, and a design to check. Nothing is built.

- **Today:** none of the worksheet PDFs holds any text, each page is an image at 192 dots per inch, and a median student sheet is 2.41 MB. `worksheet-real-text/measurements.md`
- **Design:** draw the text and lines into the PDF from the laid-out page; same button, same download. `docs/plans/2026-12-23-worksheet-real-text.md`
- **Waiting for:** the lead's and the audit's check of the design, and the worksheet lane's new top tree. It is cutting patches 5 to 11 again and asked this lane not to cut on `057eba053ea3`.

## Ready

No patch yet.

## Verdicts received

- **05:29 UTC, lanes lead:** way B accepted in principle, subject to the audit and then the integrator. It asked for font licences, what a screen reader gets, characters no font has, graphs, answers, the six failing exports, and the largest file. All are in version 2 of the design.
- **Audit:** not yet.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Teacher copy of Rational Exponents, warm-up question 1, with the worksheet lane's patches 1 to 10 | The answer to x⁵ · x³ = x^? prints as "x?8": the question mark is not raised, and the answer runs into it. Parts a and b also print "x?" where part c has the mark raised | yes | teacher; parts a and b also student | the answer line is "x^5 · x^3 = x^?: 8"; `src/platform/resources/assignmentWorksheetPdf.js`, `appendPrinted` and the answer box (the worksheet lane's). Not checked on `main` | built-in lesson L3_Rational_Exponents, made-up student "Sam Example" |
| Any worksheet PDF from a long lesson | A long wait: 29 seconds for 28 pages here | yes | student, teacher | `src/platform/resources/assignmentWorksheetPdf.js`, `generateAssignmentWorksheetPdfBlob`, on `main` | built-in lesson District_DOL1_Technology_Graph_Analysis_Review |
| Any worksheet PDF | Page counts can differ by a page or two between two computers with different screens | no | student, teacher | same file, `buildPages` | ten built-in lessons |
