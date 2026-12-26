# Compare the Sequences: Submit stays beside the plotting (lane: polish fixes, question screen)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** plotting two sequences takes more than one Chromebook screen, and at its foot the comparison and Submit had gone up behind the pinned task card, leaving an empty card.

**What changes:** on a laptop the comparison follows the scroll, just under the task card.

**What does not:** marking, Work View, the other sequence screens, and windows under 1000px wide.

Held by `comparisonInView` in `tests/browser/teacherWorkflow/assignmentChromeJourneys.mjs`, at 1366 by 768 and at an inner height of 633.
