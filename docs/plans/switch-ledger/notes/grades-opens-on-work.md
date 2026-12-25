# Grades opens on a lesson the class has begun (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** with nothing chosen, Grades opened on the open lesson due soonest. When that was a lesson nobody had begun, the teacher saw a whole class of "not started", with the lessons that have grades further down the list (polish walk, row 439).

**What changes, for a teacher who opens Grades with no lesson chosen:** Grades opens on the first lesson, in the same order as before, that anyone in the class has begun: open lessons first, then the one that closed last. The list and its order are the same, and any lesson can be chosen.

**What does not:** no grade, count or average. A lesson the teacher chooses stays chosen. If nobody has begun any lesson, it opens where it did before.

Held by `tests/browser/teacherWorkflow/gradesOpensOnWorkJourneys.mjs` and `tests/platform/teacherGradebookScope.test.mjs`.
