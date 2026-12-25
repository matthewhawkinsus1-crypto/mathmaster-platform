# Every printed page of a case review says whose it is (lane: polish fixes)

Box **a**, a visible change with no switch. Row 668 of the polish walk. The owner said yes (Q478, 24 December 2026).

**What was wrong.** "Print / Save PDF" made about ten pages. Pages 2 to 10 had no name, no title and no page number, so a dropped page belonged to nobody.

**What changes.** Each page has the title and the student's name and ID at the top, and "Page 2 of 10" at the foot. Page 1 already has the title and the name, so it gets only its number. The paper's margins are now set by the page, so a long case review can run to a different number of pages.

**What does not change.** Nothing on the screen, no words in the case review itself, and no other printed page.

**Where it shows.** In Chrome and Edge from version 131, Chromebooks included. A browser that cannot do this prints the case review without these lines, as before.

Held by `tests/platform/casePrintPage.test.mjs` and `tests/browser/teacherWorkflow/caseReviewPrintJourneys.mjs`, which reads the PDF.
