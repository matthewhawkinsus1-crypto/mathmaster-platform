# The printed worksheet, whole (worksheet lane)

**Patch 1, a number line's inequality.** Every hunk **waits for the owner's yes**.

- Box (d), `assignmentWorksheetPdfModel.js` and `worksheetPrintPreflight.js`: five built-in number line questions printed, under "Given", the inequality the student is to work out. The sheet no longer prints it for any number line question, and the print check no longer asks for it. Held by `tests/platform/worksheetPrintsNoAnswer.test.mjs`.
- Box (c), `teacherAssignmentWorksheetExport.js`: the part that resolves the questions is its own function, so the test reads what the sheet is made from. The sheet is the same.

No server function is touched. Nothing loads these files until someone asks for a PDF or a Pre-Flight check.
