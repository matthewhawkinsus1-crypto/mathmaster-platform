# The gradebook's table can be read (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** the column heads ran into each other ("ClassworkPracticeDOL"). Pills such as "1/6 ANSWERED" broke over two lines. A student with no work yet had three lines saying nothing was recorded.

**What changes:** the heads are smaller, with a gap between them. Pills stay on one line. A student with nothing recorded has one dash under Activity.

**What does not:** every score, every column, the rows' order, and "Details". No grade is worked out differently.

Held by `tests/browser/teacherWorkflow/gradebookTableJourneys.mjs`.
