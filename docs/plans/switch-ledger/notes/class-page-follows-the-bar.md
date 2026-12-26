# The Classes page shows the class chosen above it (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** on the Classes page, a teacher who chose a class in the bar at the top still saw the list of all classes. The page read that choice only as it opened.

**What changes, for a teacher:** choosing a class in the bar shows that class at once, choosing another shows that one, and "All classes" goes back to the list.

**What does not:** the class cards and "All Classes" on the page work as before. No words, grades or settings change.

Held by `tests/browser/teacherWorkflow/classPageFollowsTheBarJourneys.mjs`.
