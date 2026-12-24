# The Gradebook says when a group is empty, and what the rigor check found

Polish walk rows 644 and 645. Priority list line 2. One patch, for today's view and the new one. Not merged; the new words wait for the owner's yes.

| | |
| --- | --- |
| File | `slice-patches/gradebook-says/GRADEBOOK-SAYS-WHAT-IT-FOUND.patch` |
| sha256 | `58ed9ad0b2b59a2694067cf14ec5cb319a595129cc34e2cd56c19eef5357fc61` |
| Base | main after polish set A, tree `62ee00308b54f8d055a51159b085b55af858cb23`, rebuilt here from its parts |
| Tree after it | `f149c7eaa51a5814ec0630103f51db33fc2af08d` |

## What a teacher sees

| When | Before | After |
| --- | --- | --- |
| A number that is 0 is pressed | The table's headings, and nothing under them | "No students in this group. Show everyone" ([laptop](gradebook-says/644-laptop-light.png), [phone](gradebook-says/644-phone-light.png)) |
| The same, lower down | "No worked example was opened on this assignment", with no student looked at | That box is not drawn |
| "Check delivered rigor" finds too little to compare | The same sentence and the same button | "Checked. Fewer than two students have a recent delivery record for this lesson, so there is nothing to compare.", and the button reads "Check again" ([laptop](gradebook-says/645-laptop-light.png), [phone](gradebook-says/645-phone-light.png)) |
| Some histories cannot be read, and there is no answer | The same as above: a failed read was kept as an empty history | "The delivery history could not be read for 3 students. Try again." |

"Recent", because only a student's 300 newest events are read. No score changes, and a press reads what it read before.

## Checks, on the tree above

| Check | Result |
| --- | --- |
| New tests, written first | 9. Before the fix, 4 of the first 8 were red. The ninth was added with the fix |
| Planted faults | 9, all caught. One got through at first, and its test was made stricter |
| Tests that name a changed file | 1,871 in 188 files. One failed, was changed as below, and passes with its file, 11 of 11 |
| Walk of both rows: both views, laptop and phone, light and dark, by keyboard | All pass; no request left this machine |
| `gradebookTableJourneys`, `gradesOpensOnWorkJourneys` | Pass |
| `newTeacherViewParityJourneys`, laptop, light | 27 of 27 |
| Switch ledger, lint, writing | Exit 0 |
| Size | The Gradebook's own file, loaded when Grades opens: 741 bytes more before compression |

**One existing test changed.** `workedExampleTeacherView.test.mjs` pins the exact condition for drawing the worked examples. It now pins the new, stricter one in full.

**Not run:** the full platform suite (by the integrator's word) and the emulator suites. **Not seen on a screen:** the "could not be read" sentence; tests hold it.

## Landing order

Polish files 5 to 11 (`ef8d3cc98643`) land first. On them, the code and tests of this patch apply unchanged. One ledger record, `gradebookTabView.jsx.json`, needs joining.

## Seen beside it, not changed

- If some histories cannot be read but two others can, the check still answers "Every student answered questions at the same difficulty…". That sentence is in `gradeEvidence.js`, which row 375 holds.
- Read in the code, not opened: a class with no students at all still shows bare headings.
