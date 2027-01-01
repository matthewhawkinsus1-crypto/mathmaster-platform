# A phone row says when started work and a Test are due

Box **b**: loaded only by the new student view, whose switch (`NEW_STUDENT_VIEW`) is off. Nothing changes for any school today.

Where: new student view, Assignments, on a phone. A row has no Due column there. Work not started said "Due Sat, Dec 26"; once started it said only "In progress", and a Test said only "Review · 0 of 1", even when it was due the same night. Now: "In progress · due Sat, Dec 26" and "Review · 0 of 1 · due today 11:59 PM". A Test already turned in says no date. The laptop list, which has a Due column, is unchanged.

**Held by:** `tests/platform/studentNextWork.test.mjs`; it fails on `main`.
