# The "Warm-Up is active" and "Exit ticket is open" pop-ups close on arrival (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** both pop-ups are raised on another screen, such as Home, and stay ten seconds. A student who pressed Start at once carried the pop-up in with them, over the question it told them to open. Both also gave the time left to students whose support plan hides countdowns.

**What changes:** the pop-up closes as the student arrives at that Warm-Up or exit ticket. A student whose plan hides countdowns is told it is open, without the time left.

**What does not:** when the pop-ups are raised, how often, and to whom; the yellow band; and every time limit.

Held by `carriedIn` in `tests/browser/teacherWorkflow/assignmentChromeJourneys.mjs`.
