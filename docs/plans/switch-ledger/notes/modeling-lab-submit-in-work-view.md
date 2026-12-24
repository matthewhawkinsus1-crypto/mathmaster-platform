# Modeling Lab: Submit is in Work View's side list (lane: polish fixes, question screen)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** in Work View the modeling lab was the one tool with no Submit in the side list; its own button was below the screen.

**What changes:** the side list has "Submit Modeling Lab". It waits for the same work as the lab's own button and calls the same submit.

**What does not:** the lab's own button, what is sent, and marking.

Held by `labSubmitRail` in `tests/browser/teacherWorkflow/assignmentChromeJourneys.mjs`, at 1366 by 768 and at an inner height of 633.
