# No empty box when a question to solve has no formula (lane: polish fixes, question screen)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** a question to solve with no formula of its own drew an empty pale square under its heading, like a picture that did not load.

**What changes:** the box is drawn only when there is a formula to show.

**What does not:** the heading, the answer box, marking, and questions that have a formula.

Held by `noEmptyFormula` in `tests/browser/teacherWorkflow/assignmentChromeJourneys.mjs`, at 1366 by 768 and at an inner height of 633.
