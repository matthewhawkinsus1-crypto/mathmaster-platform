# A line that does nothing is not a button (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** on a student's page, a teacher who is not an administrator saw a button, "Class membership is managed in Administration". Pressing it did nothing.

**What changes, for a teacher who is not an administrator:** the same words are a plain line of text.

**What does not:** an administrator still has the class list there. "Support evidence report" beside it is still a button.

Held by `tests/browser/teacherWorkflow/classMembershipIsTextJourneys.mjs`.
