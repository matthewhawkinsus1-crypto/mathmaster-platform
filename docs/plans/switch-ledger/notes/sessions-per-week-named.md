# Sessions per week: each button says its own number (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** on Weekly Path, a press on the words "Sessions per week" set the class to 3 sessions, and that was saved at once. A screen reader also read the first button, 3, as "Sessions per week" and the sentence below it.

**What changes, for a teacher setting a class's week:** a press on the words does nothing. Each button is read as its number, in a group named "Sessions per week".

**What does not:** nothing looks different. The buttons choose what they did, and are saved as they were.

Held by `tests/browser/teacherWorkflow/sessionsPerWeekNamedJourneys.mjs`.
