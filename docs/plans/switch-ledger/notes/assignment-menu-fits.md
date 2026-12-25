# An assignment's ⋮ menu opens where all of it can be seen (lane: polish fixes, assignments and Library)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** the menu opened under or over its button wherever 260 px were free. At 1366 x 768 its sixteen actions ran past the bottom of the window, or the last of them, Delete included, were cut off inside it.

**What changes:** it opens under the button if all of it fits there, else over it, else beside it. It scrolls only when the window is too small for all of it.

**What does not:** the actions, their words and order, the keys, and the sheet on a phone.

Held by `tests/platform/cardMenuPlacement.test.mjs` and journey L of `tests/browser/teacherWorkflow/journeys.mjs`.
